import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { format } from 'date-fns';
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY!;
const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL!;
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN!;

type SupabaseAuthUser = {
  id: string;
  email?: string | null;
  email_confirmed_at?: string | null;
};

type SupabaseAuthUserResponse = {
  data: { user: SupabaseAuthUser | null };
  error: Error | null;
};

type SupabaseAuthClientWithUser = {
  getUser(jwt?: string): Promise<SupabaseAuthUserResponse>;
};

const authClient: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const adminClient: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const authClientWithUser = authClient.auth as unknown as SupabaseAuthClientWithUser;

const redis = new Redis({ url: UPSTASH_REDIS_REST_URL, token: UPSTASH_REDIS_REST_TOKEN });

const ratelimit = new Ratelimit({ 
  redis, 
  limiter: Ratelimit.slidingWindow(1, "12 s")
});

const blockedDomains = ["example.com", "test.com", "sample.com", "mailinator.com", "tempmail.org"];

const brandPrefixes: { [key: string]: string } = {
  "Flipkart": "FK", "Amazon Pay": "AP", "Myntra": "MN", "Nykaa": "NY",
  "JioMart": "JM", "Amazon Shopping": "AS", "Ajio": "AJ",
};

const generateSubmissionId = (brandName: string): string => {
  const prefix = brandPrefixes[brandName] || 'GC';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let randomPart = '';
  for (let i = 0; i < 8; i++) randomPart += characters.charAt(Math.floor(Math.random() * characters.length));
  return `${prefix}${randomPart}`;
};

async function verifyTurnstile(token: string, ip: string) {
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
    });
    const data = await res.json();
    return data.success === true;
  } catch (err) { return false; }
}

export default async function (req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin;
  const allowedOrigins = ['https://gcbazar.in', 'https://www.gcbazar.in'];
  if (process.env.NODE_ENV === 'development') allowedOrigins.push('http://localhost:8080');
  
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: "Unauthorized origin" });
  }

  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const ip = (req.headers['x-forwarded-for'] as string || "127.0.0.1").split(',')[0].trim();

  try {
    const body = req.body;
    const { vouchers, full_name, phone_number, payment_method, turnstileToken } = body;

    if (!vouchers || !Array.isArray(vouchers) || vouchers.length === 0) {
      return res.status(400).json({ error: "No vouchers provided" });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await authClientWithUser.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: "Invalid session" });
    }

    const { data: profile } = await adminClient
      .from('profiles')
      .select('account_status')
      .eq('id', user.id)
      .single();

    if (profile?.account_status === 'banned') {
      return res.status(403).json({ error: "Your account has been suspended. Please contact support." });
    }

    const userEmail = user.email?.toLowerCase() || "";
    const domain = userEmail.split('@')[1];
    if (blockedDomains.includes(domain)) {
      return res.status(403).json({ error: "Submissions from this email domain are not allowed." });
    }

    if (!user.email_confirmed_at) {
      return res.status(403).json({ error: "Please verify your email address before submitting vouchers." });
    }

    const { success: limitOk } = await ratelimit.limit(`bulk_user_${user.id}`);
    if (!limitOk) {
      return res.status(429).json({ error: "Please wait 12 seconds between bulk submissions." });
    }

    const captchaOk = await verifyTurnstile(turnstileToken, ip);
    if (!captchaOk) return res.status(403).json({ error: "Security check failed." });

    const firstBrand = vouchers[0].brand;
    const prefix = brandPrefixes[firstBrand] || 'GC';
    const { count } = await adminClient.from('sell_batches').select('*', { count: 'exact', head: true });
    const nextNum = (count || 0) + 16;
    
    // Generate distinct SUB- prefix for user bulk submissions
    const customBatchId = `SUB-${prefix}${nextNum}`;

    let totalValue = 0;
    const vouchersToInsert = vouchers.map((v: any) => {
      const value = parseFloat(v.gift_card_value);
      totalValue += value;

      return {
        id: generateSubmissionId(v.brand),
        brand: v.brand,
        gift_card_value: value,
        voucher_code: v.voucher_code,
        pin: v.pin || null,
        expiry_date: format(new Date(v.expiry_date), 'yyyy-MM-dd'),
        full_name,
        phone_number,
        email: userEmail,
        payment_method,
        upi_id: body.upi_id || null,
        bank_account_number: body.bank_account_number || null,
        ifsc_code: body.ifsc_code || null,
        bank_name: body.bank_name || null,
        turnstile_token: turnstileToken,
        user_id: user.id,
        submission_batch_id: customBatchId
      };
    });

    // Call the RPC function with the vouchers array passed directly as an object
    const { data, error: rpcError } = await adminClient.rpc('submit_voucher_batch', {
      p_batch_id: customBatchId,
      p_user_id: user.id,
      p_total_vouchers: vouchersToInsert.length,
      p_total_value: totalValue,
      p_payment_method: payment_method,
      p_upi_id: body.upi_id || null,
      p_account_holder_name: full_name,
      p_account_number: body.bank_account_number || null,
      p_ifsc_code: body.ifsc_code || null,
      p_vouchers: vouchersToInsert // Pass directly as array/object
    });

    if (rpcError) {
      console.error("RPC Error:", rpcError);
      throw new Error(rpcError.message);
    }

    return res.status(200).json({ 
      success: true, 
      batchId: customBatchId
    });
  } catch (err: any) {
    console.error("Bulk submission error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
}
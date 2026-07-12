import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY!;
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY!;
const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL!;
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN!;

// Explicitly typed client
const authClient: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
});

const ratelimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(3, "10 m"), 
});

/**
 * Normalizes an email address to prevent variants from being used as unique accounts.
 */
function normalizeEmail(email: string): string {
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2) return email.toLowerCase().trim();
  
  let [local, domain] = parts;
  
  // Remove sub-addressing
  local = local.split('+')[0];

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    domain = 'gmail.com';
    local = local.replace(/\./g, '');
  }
  
  return `${local}@${domain}`;
}

async function verifyTurnstile(token: string, ip: string) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: TURNSTILE_SECRET_KEY,
          response: token,
          remoteip: ip,
        }),
        signal: controller.signal,
      }
    );

    const data = await res.json();
    return data.success === true;
  } catch (err) {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default async function (req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin;
  const allowedOrigins = ['https://gcbazar.in', 'https://www.gcbazar.in'];
  
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded
    ? (Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0]).trim()
    : req.headers['x-real-ip']?.toString() ?? "127.0.0.1";

  try {
    const { email, turnstileToken } = req.body;

    if (!email || !turnstileToken) {
      return res.status(400).json({ error: "Required fields missing." });
    }

    const { success: rateLimitSuccess } = await ratelimit.limit(`forgot_password_${ip}`);
    if (!rateLimitSuccess) {
      return res.status(429).json({ error: "Too many requests. Please try again later." });
    }

    const captchaOk = await verifyTurnstile(turnstileToken, ip);
    if (!captchaOk) {
      return res.status(403).json({ error: "Security check failed." });
    }

    const normalizedEmail = normalizeEmail(email);

    // Use authClient for password reset with normalized email
    await authClient.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `https://www.gcbazar.in/reset-password`,
    });

    return res.status(200).json({ 
      success: true, 
      message: "If an account exists with this email, a reset link has been sent." 
    });

  } catch (err: any) {
    return res.status(500).json({ error: "Internal server error" });
  }
}
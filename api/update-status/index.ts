import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { renderEmailTemplate } from '../utils/emailRenderer.js';

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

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

export default async function (req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin;
  const allowedOrigins = ['https://gcbazar.in', 'https://www.gcbazar.in'];
  if (process.env.NODE_ENV === 'development') allowedOrigins.push('http://localhost:8080');
  
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await authClientWithUser.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: "Invalid session" });
    }

    // Verify admin role
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'admin') {
      return res.status(403).json({ error: "Admin privileges required" });
    }

    const { type, ids, status, sub_status, actual_balance, reject_reason, admin_notes, payment_status, transaction_id, id: batchId } = req.body;

    if (typeof renderEmailTemplate === 'function') {
      void renderEmailTemplate({
        title: 'GC Bazar Update Status',
        heading: 'Update status received',
        intro: 'The update-status handler processed a request.',
        body: `Type: ${type || 'unknown'}\nStatus: ${status || 'unknown'}`,
      });
    }

    console.log(`[Update Status API] Received request. Type: ${type}, Status: ${status}`);

    if (type === 'individual') {
      const updatePayload: any = { status, updated_at: new Date().toISOString(), admin_notes: admin_notes || null };
      if (status === 'approved') {
        updatePayload.sub_status = sub_status || null; 
        updatePayload.payment_status = payment_status;
        if (sub_status === 'Amount Mismatch' && actual_balance !== null) updatePayload.gift_card_value = actual_balance;
        updatePayload.transaction_id = payment_status === 'payment_done' ? transaction_id : null;
      } else {
        updatePayload.reject_reason = status === 'rejected' ? reject_reason : null;
        updatePayload.sub_status = null;
        updatePayload.payment_status = 'pending_payment';
        updatePayload.transaction_id = null;
      }

      const { error: updateError } = await adminClient.from('voucher_submissions').update(updatePayload).in('id', ids);
      if (updateError) throw updateError;
    } else if (type === 'batch') {
      const { error: batchError } = await adminClient.from('sell_batches').update({ status, updated_at: new Date().toISOString() }).eq('id', batchId);
      if (batchError) throw batchError;

      let updatePayload: any = { status: status as any, updated_at: new Date().toISOString() };
      if (status === 'paid') {
        updatePayload = { payment_status: 'payment_done', updated_at: new Date().toISOString() };
      }

      const { error: subError } = await adminClient
        .from('voucher_submissions')
        .update(updatePayload)
        .eq('submission_batch_id', batchId);
        
      if (subError) throw subError;
    }

    return res.status(200).json({ success: true });
  } catch (err: any) {
    console.error("UPDATE STATUS ERROR:", err);

    return res.status(500).json({
      error: err?.message,
      stack: err?.stack,
      details: err
    });
  }
}
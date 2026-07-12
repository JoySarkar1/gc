-- 1. Create buyers table if not exists (For Admin Liquidation Partners)
CREATE TABLE IF NOT EXISTS buyers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. Create sell_batches table if not exists (Handles both SUB- and LIQ- batches)
CREATE TABLE IF NOT EXISTS sell_batches (
    id TEXT PRIMARY KEY, -- Can be SUB-... or LIQ-...
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    total_value NUMERIC NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    buyer_name TEXT,
    buyer_phone TEXT,
    total_vouchers INTEGER,
    payment_method TEXT,
    upi_id TEXT,
    account_holder_name TEXT,
    account_number TEXT,
    ifsc_code TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
    admin_notes TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Add batch reference columns to voucher_submissions table if they don't exist
ALTER TABLE voucher_submissions ADD COLUMN IF NOT EXISTS submission_batch_id TEXT REFERENCES sell_batches(id) ON DELETE SET NULL;
ALTER TABLE voucher_submissions ADD COLUMN IF NOT EXISTS sell_batch_id TEXT REFERENCES sell_batches(id) ON DELETE SET NULL;

-- 4. Drop the existing function first to avoid parameter defaults conflict
DROP FUNCTION IF EXISTS submit_voucher_batch(text, uuid, integer, numeric, text, text, text, text, text, jsonb);

-- 5. Create the RPC function for secure bulk submissions
CREATE OR REPLACE FUNCTION submit_voucher_batch(
    p_batch_id TEXT,
    p_user_id UUID,
    p_total_vouchers INTEGER,
    p_total_value NUMERIC,
    p_payment_method TEXT,
    p_upi_id TEXT,
    p_account_holder_name TEXT,
    p_account_number TEXT,
    p_ifsc_code TEXT,
    p_vouchers JSONB
) RETURNS VOID AS $$
DECLARE
    v_voucher RECORD;
BEGIN
    -- Insert the main batch record into sell_batches
    INSERT INTO sell_batches (
        id,
        total_value,
        user_id,
        total_vouchers,
        payment_method,
        upi_id,
        account_holder_name,
        account_number,
        ifsc_code,
        status
    ) VALUES (
        p_batch_id,
        p_total_value,
        p_user_id,
        p_total_vouchers,
        p_payment_method,
        p_upi_id,
        p_account_holder_name,
        p_account_number,
        p_ifsc_code,
        'pending'
    );

    -- Loop through the JSONB array and insert individual vouchers
    FOR v_voucher IN SELECT * FROM jsonb_to_recordset(p_vouchers) AS x(
        id TEXT,
        brand TEXT,
        gift_card_value NUMERIC,
        voucher_code TEXT,
        pin TEXT,
        expiry_date DATE,
        full_name TEXT,
        phone_number TEXT,
        email TEXT,
        payment_method TEXT,
        upi_id TEXT,
        bank_account_number TEXT,
        ifsc_code TEXT,
        bank_name TEXT,
        turnstile_token TEXT,
        user_id UUID,
        submission_batch_id TEXT
    ) LOOP
        INSERT INTO voucher_submissions (
            id,
            brand,
            gift_card_value,
            voucher_code,
            pin,
            expiry_date,
            full_name,
            phone_number,
            email,
            payment_method,
            upi_id,
            bank_account_number,
            ifsc_code,
            bank_name,
            turnstile_token,
            user_id,
            submission_batch_id,
            status,
            payment_status
        ) VALUES (
            v_voucher.id,
            v_voucher.brand,
            v_voucher.gift_card_value,
            v_voucher.voucher_code,
            v_voucher.pin,
            v_voucher.expiry_date,
            v_voucher.full_name,
            v_voucher.phone_number,
            v_voucher.email,
            v_voucher.payment_method,
            v_voucher.upi_id,
            v_voucher.bank_account_number,
            v_voucher.ifsc_code,
            v_voucher.bank_name,
            v_voucher.turnstile_token,
            v_voucher.user_id,
            v_voucher.submission_batch_id,
            'pending',
            'pending_payment'
        );
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
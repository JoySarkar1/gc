-- This function handles bulk voucher submissions atomically.
-- It creates a record in 'sell_batches' and multiple records in 'voucher_submissions'.

CREATE OR REPLACE FUNCTION submit_voucher_batch(
  p_batch_id TEXT,
  p_user_id UUID,
  p_total_vouchers INTEGER,
  p_total_value NUMERIC,
  p_payment_method TEXT,
  p_upi_id TEXT DEFAULT NULL,
  p_account_holder_name TEXT DEFAULT NULL,
  p_account_number TEXT DEFAULT NULL,
  p_ifsc_code TEXT DEFAULT NULL,
  p_vouchers JSONB DEFAULT NULL -- Changed to JSONB to handle the array of objects
) RETURNS VOID AS $$
DECLARE
  v_voucher JSONB;
BEGIN
  -- 1. Insert into sell_batches (this represents the user's bulk submission)
  INSERT INTO sell_batches (
    id,
    user_id,
    total_value,
    total_vouchers,
    payment_method,
    upi_id,
    account_holder_name,
    account_number,
    ifsc_code,
    status,
    created_at,
    updated_at
  ) VALUES (
    p_batch_id,
    p_user_id,
    p_total_value,
    p_total_vouchers,
    p_payment_method,
    p_upi_id,
    p_account_holder_name,
    p_account_number,
    p_ifsc_code,
    'pending',
    NOW(),
    NOW()
  );

  -- 2. Loop through the vouchers and insert them
  FOR v_voucher IN SELECT * FROM jsonb_array_elements(p_vouchers)
  LOOP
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
      payment_status,
      created_at,
      updated_at
    ) VALUES (
      (v_voucher->>'id'),
      (v_voucher->>'brand'),
      (v_voucher->>'gift_card_value')::NUMERIC,
      (v_voucher->>'voucher_code'),
      (v_voucher->>'pin'),
      (v_voucher->>'expiry_date')::DATE,
      (v_voucher->>'full_name'),
      (v_voucher->>'phone_number'),
      (v_voucher->>'email'),
      (v_voucher->>'payment_method'),
      (v_voucher->>'upi_id'),
      (v_voucher->>'bank_account_number'),
      (v_voucher->>'ifsc_code'),
      (v_voucher->>'bank_name'),
      (v_voucher->>'turnstile_token'),
      (v_voucher->>'user_id')::UUID,
      p_batch_id,
      'pending',
      'pending_payment',
      NOW(),
      NOW()
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
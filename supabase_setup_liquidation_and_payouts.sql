-- 1. Create Buyers Table
CREATE TABLE IF NOT EXISTS public.buyers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Sell Batches Table
CREATE TABLE IF NOT EXISTS public.sell_batches (
    id TEXT PRIMARY KEY DEFAULT 'SE' || upper(substring(gen_random_uuid()::text from 1 for 8)),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    total_value NUMERIC NOT NULL DEFAULT 0,
    user_id UUID REFERENCES auth.users(id),
    admin_notes TEXT,
    buyer_name TEXT,
    buyer_phone TEXT
);

-- 3. Add sell_batch_id to voucher_submissions
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='voucher_submissions' AND column_name='sell_batch_id') THEN
        ALTER TABLE public.voucher_submissions ADD COLUMN sell_batch_id TEXT REFERENCES public.sell_batches(id) ON DELETE SET NULL;
    END IF;
END $$;

-- 4. Add Payout Preference fields to Profiles
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='preferred_payment_method') THEN
        ALTER TABLE public.profiles 
        ADD COLUMN preferred_payment_method TEXT DEFAULT 'UPI',
        ADD COLUMN preferred_upi_id TEXT,
        ADD COLUMN preferred_bank_name TEXT,
        ADD COLUMN preferred_bank_account_number TEXT,
        ADD COLUMN preferred_ifsc_code TEXT;
    END IF;
END $$;

-- 5. Enable RLS
ALTER TABLE public.buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sell_batches ENABLE ROW LEVEL SECURITY;

-- 6. Create Admin Policies (Assuming 'admin' role exists in profiles)
-- We drop them first to avoid "already exists" errors

-- Policy for Buyers
DROP POLICY IF EXISTS "Admins can do everything with buyers" ON public.buyers;
CREATE POLICY "Admins can do everything with buyers" ON public.buyers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- Policy for Sell Batches
DROP POLICY IF EXISTS "Admins can do everything with sell_batches" ON public.sell_batches;
CREATE POLICY "Admins can do everything with sell_batches" ON public.sell_batches
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- Policy for Users to see their own batches
DROP POLICY IF EXISTS "Users can view their own sell batches" ON public.sell_batches;
CREATE POLICY "Users can view their own sell batches" ON public.sell_batches
    FOR SELECT USING (auth.uid() = user_id);
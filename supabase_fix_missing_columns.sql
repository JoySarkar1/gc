-- Add missing columns to sell_batches table
DO $$ 
BEGIN 
    -- Add buyer_name if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='sell_batches' AND column_name='buyer_name') THEN
        ALTER TABLE public.sell_batches ADD COLUMN buyer_name TEXT;
    END IF;
    
    -- Add buyer_phone if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='sell_batches' AND column_name='buyer_phone') THEN
        ALTER TABLE public.sell_batches ADD COLUMN buyer_phone TEXT;
    END IF;
END $$;

-- Notify PostgREST to reload the schema cache
NOTIFY pgrst, 'reload schema';
-- Step 1: Remove the DEFAULT constraint from the 'id' column
-- This ensures that Supabase does not automatically generate IDs for new rows.
ALTER TABLE public.voucher_submissions ALTER COLUMN id DROP DEFAULT;

-- Step 2: If 'id' was an IDENTITY column, you might need to drop and re-add it
-- However, dropping and re-adding can be complex if there's existing data.
-- A simpler approach is to ensure the DEFAULT is removed and then rely on the application.
-- If you encounter errors after Step 1, it might be because 'id' is an IDENTITY column.
-- In that case, you would need to:
-- ALTER TABLE public.voucher_submissions ALTER COLUMN id DROP IDENTITY;
-- But let's try DROP DEFAULT first, as it's safer.

-- After running these commands, your application will be responsible for providing the 'id'.
-- The 'id' column should remain as TEXT or VARCHAR in your table definition.
-- 1. Enable RLS on the submissions table
ALTER TABLE public.voucher_submissions ENABLE ROW LEVEL SECURITY;

-- 2. Drop any existing permissive policies
DROP POLICY IF EXISTS "Allow public insert" ON public.voucher_submissions;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.voucher_submissions;

-- 3. Create a policy that allows ONLY the service_role (API) to insert
-- This prevents the attacker from using the 'anon' key to bypass the API.
CREATE POLICY "Restrict insert to service role" 
ON public.voucher_submissions 
FOR INSERT 
TO service_role 
WITH CHECK (true);

-- 4. Allow users to view ONLY their own submissions
CREATE POLICY "Users can view own submissions" 
ON public.voucher_submissions 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- 5. Allow admins to view everything
CREATE POLICY "Admins can view all submissions" 
ON public.voucher_submissions 
FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);
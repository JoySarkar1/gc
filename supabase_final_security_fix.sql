-- Ensure the is_admin function is robust and handles nulls
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- VOUCHER_SUBMISSIONS: Ensure Admin can see EVERYTHING for aggregation
DROP POLICY IF EXISTS "Voucher access policy" ON public.voucher_submissions;
DROP POLICY IF EXISTS "Admin full access" ON public.voucher_submissions;

CREATE POLICY "Admin select all" 
ON public.voucher_submissions FOR SELECT 
TO authenticated 
USING (is_admin() OR auth.uid() = user_id);

CREATE POLICY "Admin full control" 
ON public.voucher_submissions FOR ALL 
TO authenticated 
USING (is_admin());

-- PROFILES: Ensure Admin can see all profiles for the management list
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.profiles;
CREATE POLICY "Admin and owner read profiles" 
ON public.profiles FOR SELECT 
TO authenticated 
USING (is_admin() OR auth.uid() = id);
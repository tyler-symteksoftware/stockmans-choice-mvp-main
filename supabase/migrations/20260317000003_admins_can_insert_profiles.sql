-- Allow admins to create profile rows for new bidders (created via Auth Admin API).
-- Profile insert is then done with the same apiClient as other profile access (admin's session).
CREATE POLICY "Admins can create profiles for new users"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

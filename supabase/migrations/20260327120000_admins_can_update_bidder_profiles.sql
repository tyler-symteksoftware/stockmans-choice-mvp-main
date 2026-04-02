-- Admins can update bidder profile rows (email, phone sync with auth when email is changed via Admin API).
CREATE POLICY "Admins can update bidder profiles"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    AND public.profiles.role = 'bidder'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    AND public.profiles.role = 'bidder'
  );

-- Allow authenticated bidders to view active, pending_close, and closed lots (same as public browse).
-- Admins continue to see all lots. Fixes bidders only seeing active lots when logged in.

DROP POLICY IF EXISTS "Authenticated users can view active lots, admins all" ON public.lots;
DROP POLICY IF EXISTS "Authenticated users can view active closed pending lots, admins" ON public.lots;

CREATE POLICY "Authenticated users can view active closed pending lots, admins all"
  ON public.lots
  FOR SELECT
  TO authenticated
  USING (
    status IN ('active', 'pending_close', 'closed')
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

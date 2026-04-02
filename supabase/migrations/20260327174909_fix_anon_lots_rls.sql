-- Fix: Restrict anon SELECT policy on lots to match authenticated non-admin policy.
-- Previously anon could see ALL lots (USING (true)), including draft/withdrawn,
-- causing different sort results from lots_public_display compared to authenticated users.

DROP POLICY IF EXISTS "Anyone can view all lots" ON public.lots;

CREATE POLICY "Anon can view active pending_close closed lots"
  ON public.lots
  FOR SELECT
  TO anon
  USING (status IN ('active', 'pending_close', 'closed'));

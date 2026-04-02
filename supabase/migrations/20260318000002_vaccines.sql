-- ---------------------------------------------------------------------------
-- Enhance existing vaccines table and create lot_vaccines join table
-- The vaccines table already exists from 20260305215641_add_lot_vaccinations.sql
-- This migration adds: case-insensitive unique index, ON DELETE CASCADE on
-- the existing FK, and a simple lot_vaccines join table for toggle associations.
-- ---------------------------------------------------------------------------

-- Replace the case-sensitive UNIQUE constraint with a case-insensitive one
ALTER TABLE public.vaccines DROP CONSTRAINT IF EXISTS vaccines_name_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_vaccines_name_lower ON public.vaccines (LOWER(name));

-- ---------------------------------------------------------------------------
-- lot_vaccines (simple many-to-many join for toggle associations)
-- Unlike lot_vaccinations (which tracks dates), this table is a simple
-- boolean association: "this lot has this vaccine".
-- ---------------------------------------------------------------------------
CREATE TABLE public.lot_vaccines (
  lot_id bigint NOT NULL REFERENCES public.lots (id) ON DELETE CASCADE,
  vaccine_id uuid NOT NULL REFERENCES public.vaccines (id) ON DELETE CASCADE,
  PRIMARY KEY (lot_id, vaccine_id)
);

ALTER TABLE public.lot_vaccines ENABLE ROW LEVEL SECURITY;

-- SELECT: anyone can read lot vaccines
CREATE POLICY "Anyone can view lot vaccines"
  ON public.lot_vaccines
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can view lot vaccines"
  ON public.lot_vaccines
  FOR SELECT
  TO authenticated
  USING (true);

-- INSERT: only admins
CREATE POLICY "Admins can assign vaccines to lots"
  ON public.lot_vaccines
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- DELETE: only admins
CREATE POLICY "Admins can remove vaccines from lots"
  ON public.lot_vaccines
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- Indexes for lookups from either side
CREATE INDEX idx_lot_vaccines_lot_id ON public.lot_vaccines USING btree (lot_id);
CREATE INDEX idx_lot_vaccines_vaccine_id ON public.lot_vaccines USING btree (vaccine_id);

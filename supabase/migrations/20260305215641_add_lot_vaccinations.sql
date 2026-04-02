-- =============================================================================
-- Migration: Add vaccines lookup table and lot_vaccinations join table
-- Feature: 003-lot-vaccinations
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Vaccines lookup table
-- ---------------------------------------------------------------------------
CREATE TABLE public.vaccines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE
);

ALTER TABLE public.vaccines ENABLE ROW LEVEL SECURITY;

-- Admins can manage vaccines
CREATE POLICY "Admins can manage vaccines"
  ON public.vaccines
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- Anyone can read vaccines
CREATE POLICY "Anyone can view vaccines"
  ON public.vaccines
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- 2. Lot vaccinations join table
-- ---------------------------------------------------------------------------
CREATE TABLE public.lot_vaccinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_id bigint NOT NULL REFERENCES public.lots (id) ON DELETE CASCADE,
  vaccine_id uuid NOT NULL REFERENCES public.vaccines (id),
  date_administered date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lot_vaccinations ENABLE ROW LEVEL SECURITY;

-- Admins can manage all lot vaccination records
CREATE POLICY "Admins can manage lot vaccinations"
  ON public.lot_vaccinations
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- Anyone can view vaccinations on active lots
CREATE POLICY "Anyone can view vaccinations on active lots"
  ON public.lot_vaccinations
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lots
      WHERE id = lot_vaccinations.lot_id AND status = 'active'
    )
  );

-- ---------------------------------------------------------------------------
-- 3. Indexes
-- ---------------------------------------------------------------------------
CREATE INDEX idx_lot_vaccinations_lot ON public.lot_vaccinations USING btree (lot_id);
CREATE INDEX idx_lot_vaccinations_vaccine ON public.lot_vaccinations USING btree (vaccine_id);
CREATE INDEX idx_lot_vaccinations_lot_date ON public.lot_vaccinations USING btree (lot_id, date_administered DESC);

-- ---------------------------------------------------------------------------
-- 4. Trigger: auto-update updated_at on change
-- ---------------------------------------------------------------------------
CREATE TRIGGER handle_lot_vaccinations_updated_at
  BEFORE UPDATE ON public.lot_vaccinations
  FOR EACH ROW
  EXECUTE FUNCTION extensions.moddatetime(updated_at);

-- =============================================================================
-- Rename lots.breed_type → category (finite set enforced in the app UI)
-- =============================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'lots' AND column_name = 'breed_type'
  ) THEN
    ALTER TABLE public.lots RENAME COLUMN breed_type TO category;
  END IF;
END $$;

DROP INDEX IF EXISTS public.idx_lots_breed_type;
CREATE INDEX IF NOT EXISTS idx_lots_category ON public.lots USING btree (category);

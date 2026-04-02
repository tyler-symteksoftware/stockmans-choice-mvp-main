-- =============================================================================
-- Add seller_id FK to lots, drop seller_name
-- =============================================================================

-- Add seller_id column referencing sellers table
ALTER TABLE public.lots
  ADD COLUMN seller_id bigint
  REFERENCES public.sellers(id) ON DELETE RESTRICT;

-- Drop the free-text seller_name column (replaced by seller_id FK)
ALTER TABLE public.lots
  DROP COLUMN IF EXISTS seller_name;

-- Index for FK lookups
CREATE INDEX idx_lots_seller_id ON public.lots USING btree (seller_id);

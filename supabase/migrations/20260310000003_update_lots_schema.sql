-- =============================================================================
-- Update lots table: new columns, remove starts_at/ends_at, update status CHECK
-- Feature: 005-lot-schema-updates
--
-- Adds: post_close_status, pending_close_at, address_city, address_state
-- Removes: starts_at, ends_at, starting_price
-- Modifies: status CHECK, territory_id (now FK to territories), current_price default
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Add new columns
-- ---------------------------------------------------------------------------
ALTER TABLE public.lots ADD COLUMN post_close_status text CHECK (
  post_close_status IN ('pending_payment', 'paid', 'ready_for_pickup', 'completed', 'cancelled')
);
ALTER TABLE public.lots ADD COLUMN pending_close_at timestamptz;
ALTER TABLE public.lots ADD COLUMN address_city text;
ALTER TABLE public.lots ADD COLUMN address_state text;

-- ---------------------------------------------------------------------------
-- 2. Drop starts_at, ends_at, starting_price
-- ---------------------------------------------------------------------------
ALTER TABLE public.lots DROP COLUMN starts_at;
ALTER TABLE public.lots DROP COLUMN ends_at;
ALTER TABLE public.lots DROP CONSTRAINT lots_check;  -- current_price >= starting_price
ALTER TABLE public.lots DROP CONSTRAINT lots_starting_price_check;  -- starting_price > 0
ALTER TABLE public.lots DROP COLUMN starting_price;
ALTER TABLE public.lots ALTER COLUMN current_price SET DEFAULT 0.00;
ALTER TABLE public.lots ALTER COLUMN current_price DROP NOT NULL;

-- ---------------------------------------------------------------------------
-- 3. Update status CHECK constraint
--    Old: ('draft', 'active', 'closed')
--    New: ('draft', 'active', 'pending_close', 'closed', 'withdrawn')
-- ---------------------------------------------------------------------------
ALTER TABLE public.lots DROP CONSTRAINT lots_status_check;
ALTER TABLE public.lots ADD CONSTRAINT lots_status_check
  CHECK (status IN ('draft', 'active', 'pending_close', 'closed', 'withdrawn'));

-- ---------------------------------------------------------------------------
-- 4. Convert territory_id from text to bigint FK → territories.id
-- ---------------------------------------------------------------------------
ALTER TABLE public.lots DROP COLUMN territory_id;
ALTER TABLE public.lots ADD COLUMN territory_id bigint REFERENCES public.territories (id) ON DELETE SET NULL;

-- ---------------------------------------------------------------------------
-- 5. Add indexes
-- ---------------------------------------------------------------------------
CREATE INDEX idx_lots_post_close_status ON public.lots (post_close_status) WHERE post_close_status IS NOT NULL;

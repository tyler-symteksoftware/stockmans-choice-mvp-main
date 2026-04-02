-- Bidder-saved lots: ordered list of lot IDs on the bidder profile.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS saved_lot_ids bigint[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.profiles.saved_lot_ids IS 'Lot IDs saved by the bidder; order preserved (newest append).';

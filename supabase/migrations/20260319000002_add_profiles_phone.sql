-- Phone number for bidder (and other) profiles; denormalized for admin display.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone text;

COMMENT ON COLUMN public.profiles.phone IS 'Contact phone; optional for legacy rows.';

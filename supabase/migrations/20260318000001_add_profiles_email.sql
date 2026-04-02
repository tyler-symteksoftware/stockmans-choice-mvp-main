-- Add email to profiles so bidder accounts table can display it (email is stored in auth.users; we denormalize for display).
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text;

-- Backfill email from auth.users for existing profile rows
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id AND (p.email IS NULL OR p.email = '');

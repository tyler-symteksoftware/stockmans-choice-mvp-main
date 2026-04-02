-- Rename role 'buyer' to 'bidder' in profiles table
-- This aligns the DB role value with the frontend terminology.

-- 1. Update existing rows
UPDATE public.profiles SET role = 'bidder' WHERE role = 'buyer';

-- 2. Replace the CHECK constraint
ALTER TABLE public.profiles DROP CONSTRAINT profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('bidder', 'seller', 'admin'));

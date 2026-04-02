-- Add new lot form fields: seller_name, pregnancy_status, pregnancy_sire
-- All nullable for backward compatibility with existing lots

ALTER TABLE public.lots
  ADD COLUMN IF NOT EXISTS seller_name text,
  ADD COLUMN IF NOT EXISTS pregnancy_status text,
  ADD COLUMN IF NOT EXISTS pregnancy_sire text;

-- =============================================================================
-- Add frontend-required columns to lots table
-- Feature: 004-frontend-backend-wiring
--
-- These columns exist in the frontend type system but were missing from the DB.
-- See: specs/004-frontend-backend-wiring/data-model.md "New DB Columns"
-- =============================================================================

ALTER TABLE public.lots ADD COLUMN title text NOT NULL DEFAULT '';
ALTER TABLE public.lots ADD COLUMN video_url text;
ALTER TABLE public.lots ADD COLUMN photo_urls text[] DEFAULT '{}';
ALTER TABLE public.lots ADD COLUMN buy_now_price numeric(10,2);
ALTER TABLE public.lots ADD COLUMN reserve_price numeric(10,2);
ALTER TABLE public.lots ADD COLUMN territory_id text;
ALTER TABLE public.lots ADD COLUMN age text;

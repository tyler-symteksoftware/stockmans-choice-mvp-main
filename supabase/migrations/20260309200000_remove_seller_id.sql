-- =============================================================================
-- Migration: Remove seller_id from lots table
--
-- The admin will track seller association in a separate system.
-- This removes the seller_id column and its foreign key to auth.users.
-- =============================================================================

ALTER TABLE public.lots DROP COLUMN seller_id;

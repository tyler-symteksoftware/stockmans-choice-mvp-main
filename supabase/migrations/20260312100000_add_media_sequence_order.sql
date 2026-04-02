-- =============================================================================
-- Add sequence_order column to media_links for photo ordering
-- Feature: 042-us-42-photo-video
-- =============================================================================

-- 1. Add column with default 0
ALTER TABLE public.media_links
  ADD COLUMN sequence_order integer NOT NULL DEFAULT 0;

-- 2. Backfill existing photo rows with sequential ordering per lot
WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY lot_id ORDER BY created_at) - 1 AS seq
  FROM public.media_links
  WHERE type = 'photo'
)
UPDATE public.media_links
SET sequence_order = numbered.seq
FROM numbered
WHERE public.media_links.id = numbered.id;

-- =============================================================================
-- Update media_links type CHECK to include video and document
-- Feature: 005-lot-schema-updates
-- =============================================================================

ALTER TABLE public.media_links DROP CONSTRAINT media_links_type_check;
ALTER TABLE public.media_links ADD CONSTRAINT media_links_type_check
  CHECK (type IN ('photo', 'video', 'document'));

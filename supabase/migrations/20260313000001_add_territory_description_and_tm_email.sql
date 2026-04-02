-- =============================================================================
-- Add email to territory_managers
-- Feature: us-59-tm (Territory & Territory Manager Administration)
-- =============================================================================

-- Add email column to territory_managers
ALTER TABLE public.territory_managers ADD COLUMN email text NOT NULL DEFAULT '';

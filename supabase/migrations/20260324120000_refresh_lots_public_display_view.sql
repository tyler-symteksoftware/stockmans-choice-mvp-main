-- Recreate lots_public_display so it exposes all current columns on public.lots.
-- PostgreSQL fixes the column list when a view is created; ALTER TABLE ... ADD COLUMN
-- on lots does not add those columns to an existing view (e.g. pregnancy_status,
-- pregnancy_sire, seller_name added after the original view migration).

DROP VIEW IF EXISTS public.lots_public_display;

CREATE VIEW public.lots_public_display
WITH (security_invoker = true)
AS
SELECT
  l.*,
  CASE
    WHEN l.status = 'active' THEN 1
    WHEN l.status = 'pending_close' THEN 2
    WHEN l.status = 'closed' THEN 3
    ELSE 4
  END AS status_priority
FROM public.lots l;

GRANT SELECT ON public.lots_public_display TO anon;
GRANT SELECT ON public.lots_public_display TO authenticated;

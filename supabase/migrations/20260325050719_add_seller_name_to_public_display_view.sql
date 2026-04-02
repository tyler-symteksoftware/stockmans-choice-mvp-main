-- Add seller_name to public display view by joining sellers table
DROP VIEW IF EXISTS public.lots_public_display;

CREATE VIEW public.lots_public_display
WITH (security_invoker = true)
AS
SELECT
  l.*,
  s.name AS seller_name,
  CASE
    WHEN l.status = 'active' THEN 1
    WHEN l.status = 'pending_close' THEN 2
    WHEN l.status = 'closed' THEN 3
    ELSE 4
  END AS status_priority
FROM public.lots l
LEFT JOIN public.sellers s ON s.id = l.seller_id;

GRANT SELECT ON public.lots_public_display TO anon;
GRANT SELECT ON public.lots_public_display TO authenticated;

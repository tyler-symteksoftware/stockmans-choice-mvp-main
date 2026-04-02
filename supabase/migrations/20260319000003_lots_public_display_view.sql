-- View: lots_public_display
-- Adds a computed status_priority column for server-side sort ordering:
--   1 = active / pending_close (shown first)
--   2 = closed (shown after active)
--   3 = draft / withdrawn (lowest priority)
-- Ordering is NOT baked into the view — callers specify order via PostgREST params.

CREATE VIEW public.lots_public_display
WITH (security_invoker = true)
AS
SELECT
  *,
  CASE
    WHEN status = 'active' THEN 1
    WHEN status = 'pending_close' THEN 2
    WHEN status = 'closed' THEN 3
    ELSE 4
  END AS status_priority
FROM public.lots;

-- Match the grants on the lots table (anon can read, authenticated can read)
GRANT SELECT ON public.lots_public_display TO anon;
GRANT SELECT ON public.lots_public_display TO authenticated;

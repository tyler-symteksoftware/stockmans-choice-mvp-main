-- Grant table-level permissions to anon and authenticated roles.
-- Supabase local dev does this automatically, but hosted projects
-- may not if migrations are applied outside the default flow.

-- profiles: authenticated can read all, insert/update own (RLS enforces row-level)
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

-- lots: anon can read, authenticated can read; admins can write (RLS enforces)
GRANT SELECT ON public.lots TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lots TO authenticated;

-- bids: authenticated can read and insert (RLS enforces row-level)
GRANT SELECT, INSERT ON public.bids TO authenticated;

-- badges: anon can read, authenticated can read; admins can write (RLS enforces)
GRANT SELECT ON public.badges TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.badges TO authenticated;

-- lot_badges: anon can read, authenticated can read; admins can write (RLS enforces)
GRANT SELECT ON public.lot_badges TO anon;
GRANT SELECT, INSERT, DELETE ON public.lot_badges TO authenticated;

-- Sequences (needed for INSERT on tables with serial/identity columns)
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon;

-- Table-level GRANTs for vaccines-related tables. RLS policies already restrict
-- writes to admins; without these grants PostgREST returns "permission denied for table vaccines".

-- vaccines: public read; authenticated CRUD (RLS: admins for writes)
GRANT SELECT ON public.vaccines TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vaccines TO authenticated;

-- lot_vaccinations: public read on active lots via RLS; admin manage-all policy
GRANT SELECT ON public.lot_vaccinations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lot_vaccinations TO authenticated;

-- lot_vaccines: join table for lot ↔ vaccine toggles
GRANT SELECT ON public.lot_vaccines TO anon;
GRANT SELECT, INSERT, DELETE ON public.lot_vaccines TO authenticated;

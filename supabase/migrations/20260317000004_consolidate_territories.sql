-- =============================================================================
-- Consolidate territories + territory_managers into a single territories table
-- Feature: 060-territory-lot-sync
--
-- Changes:
--   1. Merge territory_managers fields into territories
--   2. Recreate territories with TEXT PK (Mapbox tileset territory_id)
--   3. Drop territory_managers table
--   4. Change lots.territory_id from BIGINT FK to TEXT (no FK)
--   5. Recreate RLS policies on territories
--   6. Add lots RLS policy for authenticated users viewing active/closed/pending
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Add manager columns to territories (temporary, for data migration)
-- ---------------------------------------------------------------------------
ALTER TABLE public.territories ADD COLUMN manager_name text;
ALTER TABLE public.territories ADD COLUMN manager_email text;
ALTER TABLE public.territories ADD COLUMN manager_phone text;
ALTER TABLE public.territories ADD COLUMN manager_photo text;
ALTER TABLE public.territories ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

-- ---------------------------------------------------------------------------
-- 2. Copy data from territory_managers into territories
-- ---------------------------------------------------------------------------
UPDATE public.territories t
SET
  manager_name  = tm.name,
  manager_email = tm.email,
  manager_phone = tm.phone
FROM public.territory_managers tm
WHERE tm.territory_id = t.id;

-- ---------------------------------------------------------------------------
-- 3. Drop territory_managers table (cascade drops FK, trigger, policies)
-- ---------------------------------------------------------------------------
DROP TRIGGER IF EXISTS handle_territory_managers_updated_at ON public.territory_managers;
DROP TABLE public.territory_managers CASCADE;

-- ---------------------------------------------------------------------------
-- 4. Drop FK on lots.territory_id before altering territories PK
-- ---------------------------------------------------------------------------
ALTER TABLE public.lots DROP CONSTRAINT IF EXISTS lots_territory_id_fkey;

-- ---------------------------------------------------------------------------
-- 5. Recreate territories with TEXT PK
--    - Create new table, migrate data, swap
-- ---------------------------------------------------------------------------
CREATE TABLE public.territories_new (
  id text PRIMARY KEY,
  name text NOT NULL,
  manager_name text,
  manager_email text,
  manager_phone text,
  manager_photo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Migrate existing data (cast numeric id to text)
INSERT INTO public.territories_new (id, name, manager_name, manager_email, manager_phone, manager_photo, created_at, updated_at)
SELECT
  id::text,
  name,
  manager_name,
  manager_email,
  manager_phone,
  manager_photo,
  created_at,
  updated_at
FROM public.territories;

-- Drop old table (cascade drops its policies, grants, etc.)
DROP TABLE public.territories CASCADE;

-- Rename new table
ALTER TABLE public.territories_new RENAME TO territories;

-- ---------------------------------------------------------------------------
-- 6. Change lots.territory_id from BIGINT to TEXT (no FK)
-- ---------------------------------------------------------------------------
ALTER TABLE public.lots
  ALTER COLUMN territory_id TYPE text USING territory_id::text;

-- ---------------------------------------------------------------------------
-- 7. Enable RLS and recreate policies on territories
-- ---------------------------------------------------------------------------
ALTER TABLE public.territories ENABLE ROW LEVEL SECURITY;

-- Anyone can read
CREATE POLICY "territories_select_anon"
  ON public.territories FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "territories_select_authenticated"
  ON public.territories FOR SELECT
  TO authenticated
  USING (true);

-- Admin-only writes
CREATE POLICY "territories_insert_admin"
  ON public.territories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

CREATE POLICY "territories_update_admin"
  ON public.territories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

CREATE POLICY "territories_delete_admin"
  ON public.territories FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- ---------------------------------------------------------------------------
-- 8. Grants on territories
-- ---------------------------------------------------------------------------
GRANT SELECT ON public.territories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.territories TO authenticated;

-- ---------------------------------------------------------------------------
-- 9. Auto-update updated_at trigger for territories
-- ---------------------------------------------------------------------------
CREATE TRIGGER handle_territories_updated_at
  BEFORE UPDATE ON public.territories
  FOR EACH ROW
  EXECUTE FUNCTION extensions.moddatetime(updated_at);

-- ---------------------------------------------------------------------------
-- 10. Lots RLS: authenticated users can view active/closed/pending lots
--     (consolidated from duplicate migration 20260313100001)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can view active lots, admins all" ON public.lots;
DROP POLICY IF EXISTS "Auth users view active/closed/pending, admins all" ON public.lots;

CREATE POLICY "Auth users view active/closed/pending, admins all"
  ON public.lots
  FOR SELECT
  TO authenticated
  USING (
    status IN ('active', 'pending_close', 'closed')
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

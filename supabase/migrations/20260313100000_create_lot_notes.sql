-- =============================================================================
-- Create lot_notes table: append-only admin notes for lots
-- Feature: 043-admin-lot-notes
-- =============================================================================

-- 1. Create table
CREATE TABLE public.lot_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_id bigint NOT NULL REFERENCES public.lots(id) ON DELETE CASCADE,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name text NOT NULL,
  content text NOT NULL CHECK (char_length(content) <= 2000 AND char_length(trim(content)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Index for reverse-chronological listing per lot
CREATE INDEX idx_lot_notes_lot_id_created_at ON public.lot_notes (lot_id, created_at DESC);

-- 3. Trigger: auto-populate author_name from profiles.display_name
CREATE OR REPLACE FUNCTION public.set_lot_note_author_name()
RETURNS trigger AS $$
BEGIN
  NEW.author_name := (
    SELECT display_name FROM public.profiles WHERE id = NEW.author_id
  );
  IF NEW.author_name IS NULL THEN
    RAISE EXCEPTION 'Author profile not found for id %', NEW.author_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_set_lot_note_author_name
  BEFORE INSERT ON public.lot_notes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_lot_note_author_name();

-- 4. Enable RLS
ALTER TABLE public.lot_notes ENABLE ROW LEVEL SECURITY;

-- 5. RLS policies: admin-only, append-only (no UPDATE/DELETE)
CREATE POLICY lot_notes_admin_select ON public.lot_notes
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

CREATE POLICY lot_notes_admin_insert ON public.lot_notes
  FOR INSERT
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- 6. Grant access to authenticated role (RLS handles authorization)
GRANT SELECT, INSERT ON public.lot_notes TO authenticated;

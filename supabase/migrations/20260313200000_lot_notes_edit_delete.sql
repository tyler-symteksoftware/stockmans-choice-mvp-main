-- =============================================================================
-- Add edit/delete support for lot_notes
-- Feature: 043-admin-lot-notes (scope change: remove append-only constraint)
-- =============================================================================

-- 1. Add updated_at column (NULL means never edited)
ALTER TABLE public.lot_notes ADD COLUMN updated_at timestamptz;

-- 2. Trigger: auto-set updated_at on every update
CREATE OR REPLACE FUNCTION public.set_lot_note_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_lot_note_updated_at
  BEFORE UPDATE ON public.lot_notes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_lot_note_updated_at();

-- 3. UPDATE RLS policy: admin can edit their own notes
CREATE POLICY lot_notes_admin_update ON public.lot_notes
  FOR UPDATE
  USING (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- 4. DELETE RLS policy: admin can delete their own notes
CREATE POLICY lot_notes_admin_delete ON public.lot_notes
  FOR DELETE
  USING (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- 5. Extend GRANT to include UPDATE and DELETE
GRANT UPDATE, DELETE ON public.lot_notes TO authenticated;

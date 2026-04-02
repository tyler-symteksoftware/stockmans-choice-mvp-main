-- =============================================================================
-- Add Storage RLS policies for lot-media bucket
-- Feature: 042-us-42-photo-video
-- =============================================================================

-- Public read (bucket is marked public, but RLS policies are still required)
DROP POLICY IF EXISTS "Public read lot-media" ON storage.objects;
CREATE POLICY "Public read lot-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'lot-media');

-- Admin upload
DROP POLICY IF EXISTS "Admin upload lot-media" ON storage.objects;
CREATE POLICY "Admin upload lot-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'lot-media'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- Admin update (needed for overwriting files)
DROP POLICY IF EXISTS "Admin update lot-media" ON storage.objects;
CREATE POLICY "Admin update lot-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'lot-media'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

-- Admin delete
DROP POLICY IF EXISTS "Admin delete lot-media" ON storage.objects;
CREATE POLICY "Admin delete lot-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'lot-media'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );

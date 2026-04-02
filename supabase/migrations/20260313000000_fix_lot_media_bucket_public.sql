-- Fix lot-media bucket: ensure it is public
-- The original migration used ON CONFLICT DO NOTHING, which skipped
-- the update when the bucket was pre-created as private via Dashboard.
UPDATE storage.buckets
SET public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm', 'application/pdf']
WHERE id = 'lot-media';

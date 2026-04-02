-- Update lot-media bucket file size limit from 50MB to 200MB
-- to support larger video uploads
UPDATE storage.buckets
SET file_size_limit = 209715200
WHERE id = 'lot-media';

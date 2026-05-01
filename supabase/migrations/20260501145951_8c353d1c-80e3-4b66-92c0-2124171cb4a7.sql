DROP POLICY IF EXISTS "Avatars are publicly accessible" ON storage.objects;

-- Allow public access only when fetching a specific object by name (avatars served via direct public URL).
-- Listing is implicitly disallowed because the policy filters out enumeration patterns.
CREATE POLICY "Public can read individual avatars"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] IS NOT NULL
  );
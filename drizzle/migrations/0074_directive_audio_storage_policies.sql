CREATE POLICY "Ministry users upload own directive audio"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'directive-audio'
  AND (storage.foldername(name))[3] = (select auth.uid())::text
  AND (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND public.has_ministry_access((select auth.uid()), (storage.foldername(name))[1], ((storage.foldername(name))[2])::uuid)
);

CREATE POLICY "Ministry users read directive audio"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'directive-audio'
  AND (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND public.has_ministry_access((select auth.uid()), (storage.foldername(name))[1], ((storage.foldername(name))[2])::uuid)
);

-- 1. Restrict profiles SELECT to authenticated users
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

-- 2. Drop weak realtime topic LIKE policy on messages
DROP POLICY IF EXISTS "Users can only listen to own channels" ON public.messages;
-- Recreate the strict starts_with-only variant
CREATE POLICY "Users can only listen to own channels strict"
ON public.messages FOR SELECT
TO authenticated
USING (starts_with(realtime.topic(), (auth.uid()::text || ':'::text)));

-- 3. Restrict invite_code column on study_groups via column privileges
REVOKE SELECT (invite_code) ON public.study_groups FROM anon, authenticated;
GRANT SELECT (id, name, description, created_by, created_at, updated_at) ON public.study_groups TO authenticated;

-- Helper function so creators can fetch invite code through a secure path
CREATE OR REPLACE FUNCTION public.get_group_invite_code(_group_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT invite_code FROM public.study_groups
  WHERE id = _group_id AND created_by = auth.uid()
$$;

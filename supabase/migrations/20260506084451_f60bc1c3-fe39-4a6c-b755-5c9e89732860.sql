CREATE OR REPLACE FUNCTION public.join_group_by_invite_code(_invite_code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _group_id uuid;
  _user_id uuid := auth.uid();
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _invite_code IS NULL OR length(trim(_invite_code)) = 0 THEN
    RAISE EXCEPTION 'Invite code required';
  END IF;

  SELECT id INTO _group_id
  FROM public.study_groups
  WHERE invite_code = lower(trim(_invite_code))
  LIMIT 1;

  IF _group_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (_group_id, _user_id, 'member')
  ON CONFLICT DO NOTHING;

  RETURN _group_id;
END;
$$;

REVOKE ALL ON FUNCTION public.join_group_by_invite_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.join_group_by_invite_code(text) TO authenticated;
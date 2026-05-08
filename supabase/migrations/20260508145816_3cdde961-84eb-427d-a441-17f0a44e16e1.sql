CREATE OR REPLACE FUNCTION public.create_study_group(_name text, _description text DEFAULT NULL)
RETURNS public.study_groups
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _group public.study_groups;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO public.study_groups (name, description, created_by)
  VALUES (_name, _description, _uid)
  RETURNING * INTO _group;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (_group.id, _uid, 'admin');

  RETURN _group;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_study_group(text, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.get_group_invite_code(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_group_invite_code(uuid) TO authenticated;

-- Drop the old insecure LIKE-based realtime policy
DROP POLICY IF EXISTS "Users can only listen to own channels" ON public.messages;

-- Re-create only the strict prefix-based policy
CREATE POLICY "Users can only listen to own channels"
ON public.messages
FOR SELECT
TO authenticated
USING (starts_with(realtime.topic(), auth.uid()::text || ':'));
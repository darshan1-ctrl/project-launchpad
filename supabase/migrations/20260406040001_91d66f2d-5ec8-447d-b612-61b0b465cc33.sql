-- Drop the insecure LIKE-based realtime policy
DROP POLICY IF EXISTS "Users can only listen to own channels" ON public.messages;

-- Create a secure prefix-based realtime policy
CREATE POLICY "Users can only listen to own channels"
ON public.messages
FOR SELECT
TO authenticated
USING (starts_with(realtime.topic(), auth.uid()::text || ':'));
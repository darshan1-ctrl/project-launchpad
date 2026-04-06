-- Restrict realtime channel subscriptions to user's own channels
CREATE POLICY "Users can only listen to own channels"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  realtime.topic() LIKE '%' || auth.uid()::text || '%'
);

-- Explicitly add UPDATE policy on messages to prevent any updates (messages are immutable)
CREATE POLICY "No one can update messages"
ON public.messages
FOR UPDATE
TO public
USING (false);
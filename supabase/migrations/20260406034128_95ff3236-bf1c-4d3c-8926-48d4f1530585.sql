-- Add missing DELETE policy for user_preferences
CREATE POLICY "Users can delete own preferences"
ON public.user_preferences
FOR DELETE
TO public
USING (auth.uid() = user_id);

-- Add missing UPDATE policy for habit_completions
CREATE POLICY "Users can update own completions"
ON public.habit_completions
FOR UPDATE
TO public
USING (auth.uid() = user_id);

-- Make study-attachments bucket private
UPDATE storage.buckets SET public = false WHERE id = 'study-attachments';
-- Add recipient_id column to messages table
ALTER TABLE public.messages
ADD COLUMN recipient_id uuid REFERENCES auth.users(id);

-- Add policy for recipients to view messages sent to them
CREATE POLICY "Users can view received messages"
ON public.messages
FOR SELECT
TO authenticated
USING (auth.uid() = recipient_id);

-- Add policy for recipients to mark messages as read (update is_read)
CREATE POLICY "Recipients can update received messages"
ON public.messages
FOR UPDATE
TO authenticated
USING (auth.uid() = recipient_id)
WITH CHECK (auth.uid() = recipient_id);
-- Fix messages table: Replace "Anyone can insert messages" policy with authenticated-only policy

-- Drop the unsafe policy that allows anyone to insert messages
DROP POLICY IF EXISTS "Anyone can insert messages" ON public.messages;

-- Create a new policy that only allows authenticated users to insert messages with their own sender_id
CREATE POLICY "Authenticated users can insert messages"
ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = sender_id);
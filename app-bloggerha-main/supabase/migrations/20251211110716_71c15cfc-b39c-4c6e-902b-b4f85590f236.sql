-- Fix Security Issue 1: profiles table - deny anonymous access explicitly
-- Add policy to explicitly deny anonymous SELECT on profiles
CREATE POLICY "Deny anonymous access to profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);

-- Fix Security Issue 2: messages table - allow users to read their own sent messages
-- Users can read messages they sent (where sender_id = auth.uid())
CREATE POLICY "Users can view own sent messages"
ON public.messages
FOR SELECT
TO authenticated
USING (auth.uid() = sender_id);

-- Allow users to delete their own messages
CREATE POLICY "Users can delete own messages"
ON public.messages
FOR DELETE
TO authenticated
USING (auth.uid() = sender_id);

-- Allow admins to delete messages
CREATE POLICY "Admins can delete messages"
ON public.messages
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));
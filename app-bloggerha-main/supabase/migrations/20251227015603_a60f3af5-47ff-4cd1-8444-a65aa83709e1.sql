-- Fix RLS security issues for guest_chats and guest_messages tables
-- Drop the insecure policies on guest_chats and guest_messages

DROP POLICY IF EXISTS "Anyone can read own guest chat by session_id" ON public.guest_chats;
DROP POLICY IF EXISTS "Anyone can read guest messages" ON public.guest_messages;

-- Drop and recreate admin policies to ensure they have correct definition
DROP POLICY IF EXISTS "Admins can view all guest chats" ON public.guest_chats;
DROP POLICY IF EXISTS "Admins can view all guest messages" ON public.guest_messages;

-- Create secure policy for guest_chats - only readable by admins
CREATE POLICY "Admins can view all guest chats" 
ON public.guest_chats 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create secure policy for guest_messages - only readable by admins
CREATE POLICY "Admins can view all guest messages" 
ON public.guest_messages 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));
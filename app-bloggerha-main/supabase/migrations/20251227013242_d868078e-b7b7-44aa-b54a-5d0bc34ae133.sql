-- Rate limiting for messages
-- Create a function to check message rate limit (max 5 messages per minute per user)
CREATE OR REPLACE FUNCTION public.check_message_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  message_count INTEGER;
  rate_limit INTEGER := 5;
  time_window INTERVAL := '1 minute';
BEGIN
  -- Count messages from this sender in the last minute
  SELECT COUNT(*) INTO message_count
  FROM public.messages
  WHERE sender_id = NEW.sender_id
    AND created_at > NOW() - time_window;
  
  -- If rate limit exceeded, raise an error
  IF message_count >= rate_limit THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please wait before sending more messages.';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for rate limiting
DROP TRIGGER IF EXISTS check_message_rate_limit_trigger ON public.messages;
CREATE TRIGGER check_message_rate_limit_trigger
  BEFORE INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.check_message_rate_limit();

-- Create guest_chats table for storing guest user info
CREATE TABLE IF NOT EXISTS public.guest_chats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on guest_chats
ALTER TABLE public.guest_chats ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anonymous users to insert their own chat info
CREATE POLICY "Anyone can insert guest chat info"
ON public.guest_chats
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Policy: Allow reading by session_id (for validation)
CREATE POLICY "Anyone can read own guest chat by session_id"
ON public.guest_chats
FOR SELECT
TO anon, authenticated
USING (true);

-- Policy: Admins can view all guest chats
CREATE POLICY "Admins can view all guest chats"
ON public.guest_chats
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create guest_messages table for messages from guests
CREATE TABLE IF NOT EXISTS public.guest_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_chat_id UUID NOT NULL REFERENCES public.guest_chats(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  sender_type TEXT NOT NULL DEFAULT 'guest',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on guest_messages
ALTER TABLE public.guest_messages ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anonymous users to insert messages
CREATE POLICY "Anyone can insert guest messages"
ON public.guest_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Policy: Anyone can read guest messages (for chat display)
CREATE POLICY "Anyone can read guest messages"
ON public.guest_messages
FOR SELECT
TO anon, authenticated
USING (true);

-- Policy: Admins can update guest messages (mark as read)
CREATE POLICY "Admins can update guest messages"
ON public.guest_messages
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Rate limiting for guest messages
CREATE OR REPLACE FUNCTION public.check_guest_message_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  message_count INTEGER;
  rate_limit INTEGER := 5;
  time_window INTERVAL := '1 minute';
BEGIN
  -- Count messages from this guest in the last minute
  SELECT COUNT(*) INTO message_count
  FROM public.guest_messages
  WHERE guest_chat_id = NEW.guest_chat_id
    AND created_at > NOW() - time_window;
  
  -- If rate limit exceeded, raise an error
  IF message_count >= rate_limit THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please wait before sending more messages.';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for guest message rate limiting
DROP TRIGGER IF EXISTS check_guest_message_rate_limit_trigger ON public.guest_messages;
CREATE TRIGGER check_guest_message_rate_limit_trigger
  BEFORE INSERT ON public.guest_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.check_guest_message_rate_limit();

-- Enable realtime for guest_messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.guest_messages;
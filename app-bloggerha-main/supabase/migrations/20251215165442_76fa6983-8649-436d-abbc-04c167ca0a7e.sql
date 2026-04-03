-- Create invitations table for tracking blogger visits
CREATE TABLE public.invitations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    blogger_id uuid NOT NULL,
    business_id uuid NOT NULL,
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
    status text NOT NULL DEFAULT 'pending',
    visit_date timestamp with time zone,
    location text,
    description text,
    business_name text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for invitations
CREATE POLICY "Admins can view all invitations" 
ON public.invitations FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update invitations" 
ON public.invitations FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Bloggers can view own invitations" 
ON public.invitations FOR SELECT 
USING (auth.uid() = blogger_id);

CREATE POLICY "Bloggers can update own invitations" 
ON public.invitations FOR UPDATE 
USING (auth.uid() = blogger_id);

CREATE POLICY "Businesses can view own invitations" 
ON public.invitations FOR SELECT 
USING (auth.uid() = business_id);

CREATE POLICY "Businesses can insert own invitations" 
ON public.invitations FOR INSERT 
WITH CHECK (auth.uid() = business_id);

CREATE POLICY "Businesses can update own invitations" 
ON public.invitations FOR UPDATE 
USING (auth.uid() = business_id);

CREATE POLICY "Businesses can delete own invitations" 
ON public.invitations FOR DELETE 
USING (auth.uid() = business_id);

CREATE POLICY "Require authentication for invitations" 
ON public.invitations FOR SELECT 
USING (false);

-- Add trigger for updated_at
CREATE TRIGGER update_invitations_updated_at
BEFORE UPDATE ON public.invitations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.invitations;
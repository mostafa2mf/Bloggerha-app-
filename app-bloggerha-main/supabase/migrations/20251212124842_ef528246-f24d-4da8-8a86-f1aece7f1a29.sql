-- Fix campaigns table: Allow bloggers to view active/published campaigns

-- Add a policy allowing bloggers to view active campaigns for collaboration opportunities
CREATE POLICY "Bloggers can view active campaigns"
ON public.campaigns
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'blogger'::app_role) 
  AND status = 'active'
);
-- Add length constraints to prevent storage exhaustion attacks
-- These constraints enforce reasonable limits on user-generated content

-- Campaigns table constraints
ALTER TABLE campaigns
  ADD CONSTRAINT campaigns_title_length CHECK (char_length(title) <= 200),
  ADD CONSTRAINT campaigns_description_length CHECK (char_length(description) <= 2000);

-- Invitations table constraints
ALTER TABLE invitations
  ADD CONSTRAINT invitations_location_length CHECK (char_length(location) <= 500),
  ADD CONSTRAINT invitations_description_length CHECK (char_length(description) <= 2000),
  ADD CONSTRAINT invitations_business_name_length CHECK (char_length(business_name) <= 200);

-- Reviews table constraints
ALTER TABLE reviews
  ADD CONSTRAINT reviews_content_length CHECK (char_length(content) <= 5000);

-- Messages table constraints
ALTER TABLE messages
  ADD CONSTRAINT messages_content_length CHECK (char_length(content) <= 2000),
  ADD CONSTRAINT messages_subject_length CHECK (char_length(subject) <= 200);

-- Notifications table constraints
ALTER TABLE notifications
  ADD CONSTRAINT notifications_title_length CHECK (char_length(title) <= 200),
  ADD CONSTRAINT notifications_message_length CHECK (char_length(message) <= 2000);
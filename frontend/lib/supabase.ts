// Simple Supabase client
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ywcugpmswaistekqzszi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3Y3VncG1zd2Fpc3Rla3F6c3ppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3NzUwNDIsImV4cCI6MjA5MDM1MTA0Mn0.jIAHXMzmnOh4N5KQC21a2jNH0CvQ-Ze9asR1UQd7VfU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Save blogger registration
export const saveBloggerRegistration = async (data: {
  firstName: string;
  lastName: string;
  username: string;
  nationalId: string;
  phone: string;
  instagramLink: string;
  followersRange: string;
  password: string;
}) => {
  const { error } = await supabase.from('registrations').insert({
    type: 'blogger',
    first_name: data.firstName,
    last_name: data.lastName,
    username: data.username,
    national_id: data.nationalId,
    phone: data.phone,
    instagram_link: data.instagramLink,
    followers_range: data.followersRange,
    password: data.password,
    status: 'pending',
    created_at: new Date().toISOString(),
  });
  return { error };
};

// Save business registration
export const saveBusinessRegistration = async (data: {
  firstName: string;
  lastName: string;
  username: string;
  nationalId: string;
  phone: string;
  businessName: string;
  businessAddress: string;
  instagramLink: string;
  password: string;
}) => {
  const { error } = await supabase.from('registrations').insert({
    type: 'business',
    first_name: data.firstName,
    last_name: data.lastName,
    username: data.username,
    national_id: data.nationalId,
    phone: data.phone,
    business_name: data.businessName,
    business_address: data.businessAddress,
    instagram_link: data.instagramLink,
    password: data.password,
    status: 'pending',
    created_at: new Date().toISOString(),
  });
  return { error };
};

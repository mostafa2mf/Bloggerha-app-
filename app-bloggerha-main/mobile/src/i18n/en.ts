// English strings (LTR)

export const en = {
  // App
  app_name: 'Bloggerha',
  
  // Auth
  login: 'Login',
  logout: 'Logout',
  register: 'Register',
  register_as_blogger: 'Register as Blogger',
  register_as_business: 'Register as Business',
  forgot_password: 'Forgot Password',
  reset_password: 'Reset Password',
  send_reset_link: 'Send Reset Link',
  email: 'Email',
  password: 'Password',
  confirm_password: 'Confirm Password',
  username: 'Username',
  dont_have_account: "Don't have an account?",
  already_have_account: 'Already have an account?',
  choose_role: 'Choose Your Role',
  i_am_blogger: "I'm a Blogger",
  i_am_business: "I'm a Business",
  create_account: 'Create Account',
  
  // Profile fields
  first_name: 'First Name',
  last_name: 'Last Name',
  phone: 'Phone Number',
  national_id: 'National ID',
  instagram_link: 'Instagram Link',
  followers_range: 'Followers Range',
  business_name: 'Business Name',
  business_address: 'Business Address',
  bio: 'About Me',
  
  // Followers ranges
  followers_1k_10k: '1K - 10K',
  followers_10k_50k: '10K - 50K',
  followers_50k_100k: '50K - 100K',
  followers_100k_500k: '100K - 500K',
  followers_500k_plus: '500K+',
  
  // Dashboard
  dashboard: 'Dashboard',
  blogger_panel: 'Blogger Panel',
  business_panel: 'Business Panel',
  welcome: 'Welcome',
  welcome_back: 'Welcome Back',
  
  // Navigation
  home: 'Home',
  explore: 'Explore',
  messages: 'Messages',
  profile: 'Profile',
  settings: 'Settings',
  invitations: 'Invitations',
  reviews: 'Reviews',
  campaigns: 'Campaigns',
  notifications: 'Notifications',
  
  // Campaigns
  browse_campaigns: 'Browse Campaigns',
  my_campaigns: 'My Campaigns',
  create_campaign: 'Create Campaign',
  campaign_details: 'Campaign Details',
  apply_now: 'Apply Now',
  application_sent: 'Application Sent',
  budget: 'Budget',
  deadline: 'Deadline',
  requirements: 'Requirements',
  platform: 'Platform',
  
  // Status
  pending: 'Pending Approval',
  approved: 'Approved',
  rejected: 'Rejected',
  blocked: 'Blocked',
  active: 'Active',
  closed: 'Closed',
  
  // Messages
  pending_approval_title: 'Account Pending Approval',
  pending_approval_message: 'Your account is under review. You will have access to the dashboard once approved by our team.',
  rejected_title: 'Account Rejected',
  rejected_message: 'Unfortunately, your registration request was rejected. Please contact support for more information.',
  blocked_title: 'Account Blocked',
  blocked_message: 'Your account has been blocked. Please contact support for more information.',
  
  // Errors
  error_generic: 'An error occurred. Please try again.',
  error_network: 'Network connection error',
  error_invalid_credentials: 'Invalid username or password',
  error_username_taken: 'This username is already taken',
  error_phone_taken: 'This phone number is already registered',
  error_national_id_taken: 'This national ID is already registered',
  error_weak_password: 'Password must be at least 8 characters',
  
  // Success
  success_registration: 'Registration successful! Your account is pending approval.',
  success_login: 'Login successful',
  success_logout: 'Logout successful',
  success_profile_updated: 'Profile updated successfully',
  success_password_reset: 'Password reset link sent to your email',
  
  // Actions
  submit: 'Submit',
  cancel: 'Cancel',
  save: 'Save',
  edit: 'Edit',
  delete: 'Delete',
  confirm: 'Confirm',
  retry: 'Retry',
  continue: 'Continue',
  back: 'Back',
  next: 'Next',
  done: 'Done',
  
  // Empty states
  no_messages: 'No messages yet',
  no_invitations: 'No invitations yet',
  no_reviews: 'No reviews yet',
  no_campaigns: 'No campaigns found',
  
  // Loading
  loading: 'Loading...',
  refreshing: 'Refreshing...',
  
  // Validation
  required_field: 'This field is required',
  invalid_phone: 'Invalid phone number',
  invalid_national_id: 'National ID must be 10 digits',
  invalid_username: 'Username must be 3-30 characters',
  invalid_email: 'Invalid email address',
  passwords_not_match: 'Passwords do not match',
  min_password_length: 'Password must be at least 8 characters',
  
  // Profile
  edit_profile: 'Edit Profile',
  change_avatar: 'Change Profile Photo',
  select_image: 'Select Image',
  take_photo: 'Take Photo',
  view_profile: 'View Profile',
  
  // Settings
  language: 'Language',
  english: 'English',
  persian: 'Persian (فارسی)',
  about_app: 'About App',
  privacy_policy: 'Privacy Policy',
  terms_of_service: 'Terms of Service',
  contact_support: 'Contact Support',
  version: 'Version',
} as const;

export type TranslationKey = keyof typeof en;

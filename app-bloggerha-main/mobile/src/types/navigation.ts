// Navigation types for Expo Router

// Auth stack routes
export type AuthStackParamList = {
  login: undefined;
  register: undefined;
  'register/blogger': undefined;
  'register/business': undefined;
  'forgot-password': undefined;
};

// Status stack routes
export type StatusStackParamList = {
  pending: undefined;
  rejected: undefined;
  blocked: undefined;
};

// Main tab routes
export type MainTabParamList = {
  index: undefined; // Home
  campaigns: undefined;
  messages: undefined;
  profile: undefined;
};

// Campaign stack routes
export type CampaignStackParamList = {
  index: undefined;
  '[id]': { id: string };
  create: undefined;
};

// Messages stack routes
export type MessagesStackParamList = {
  index: undefined;
  '[id]': { id: string };
};

// Profile stack routes
export type ProfileStackParamList = {
  index: undefined;
  edit: undefined;
  settings: undefined;
};

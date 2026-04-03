// Navigation types

export type RootStackParamList = {
  index: undefined;
  '(auth)': undefined;
  '(tabs)': undefined;
  '(status)': undefined;
};

export type AuthStackParamList = {
  login: undefined;
  register: undefined;
  blogger: undefined;
  business: undefined;
  'forgot-password': undefined;
};

export type TabsParamList = {
  index: undefined;
  campaigns: undefined;
  messages: undefined;
  profile: undefined;
};

export type StatusStackParamList = {
  pending: undefined;
  rejected: undefined;
  blocked: undefined;
};

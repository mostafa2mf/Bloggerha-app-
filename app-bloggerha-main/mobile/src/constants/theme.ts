// Theme constants - Premium Dark Theme (Black + Gold + White)

export const COLORS = {
  // Primary - Gold accent
  primary: {
    DEFAULT: '#D4AF37',
    50: '#FDF8E8',
    100: '#F9EDCC',
    200: '#F2DA94',
    300: '#EBC75C',
    400: '#E4B424',
    500: '#D4AF37',
    600: '#B8942D',
    700: '#9A7A24',
    800: '#7C611B',
    900: '#5E4812',
  },
  // Background - Pure Black / Near Black
  background: '#000000',
  backgroundSecondary: '#0A0A0A',
  backgroundTertiary: '#141414',
  surface: '#1A1A1A',
  surfaceElevated: '#242424',
  
  // Foreground - White text
  foreground: '#FFFFFF',
  foregroundSecondary: '#E5E5E5',
  foregroundMuted: '#A3A3A3',
  
  // Muted
  muted: {
    DEFAULT: '#262626',
    foreground: '#A3A3A3',
  },
  
  // Card
  card: {
    DEFAULT: '#1A1A1A',
    foreground: '#FFFFFF',
  },
  
  // Border - Gold or dark
  border: '#D4AF37',
  borderMuted: '#333333',
  borderSubtle: '#262626',
  
  // Status colors
  destructive: {
    DEFAULT: '#EF4444',
    foreground: '#FFFFFF',
  },
  success: {
    DEFAULT: '#22C55E',
    foreground: '#FFFFFF',
  },
  warning: {
    DEFAULT: '#F59E0B',
    foreground: '#000000',
  },
  info: {
    DEFAULT: '#3B82F6',
    foreground: '#FFFFFF',
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
} as const;

export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  gold: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

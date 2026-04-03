/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary - Gold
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
        // Background - Black
        background: '#000000',
        'background-secondary': '#0A0A0A',
        'background-tertiary': '#141414',
        surface: '#1A1A1A',
        'surface-elevated': '#242424',
        // Foreground - White
        foreground: '#FFFFFF',
        'foreground-secondary': '#E5E5E5',
        'foreground-muted': '#A3A3A3',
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
        // Border
        border: '#D4AF37',
        'border-muted': '#333333',
        'border-subtle': '#262626',
        // Status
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
      },
      fontFamily: {
        sans: ['Vazirmatn', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

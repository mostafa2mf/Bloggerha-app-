# Bloggerha Mobile App

A premium influencer marketing platform mobile app built with Expo and Supabase.

## \ud83c\udf1f Features

- **Multi-Role Support**: Blogger and Business accounts with role-based features
- **Dark Premium Theme**: Elegant black + gold + white design system
- **Bilingual Support**: Persian (RTL) and English (LTR) with language toggle
- **Real-time Messaging**: Powered by Supabase Realtime
- **Campaign Management**: Browse, create, and apply to campaigns
- **Secure Authentication**: Username/password auth with Supabase
- **Push Notifications**: Expo Notifications integration

## \ud83d\udee0\ufe0f Tech Stack

- **Framework**: Expo SDK 54 + React Native
- **Navigation**: Expo Router 6
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Forms**: React Hook Form + Zod
- **Styling**: NativeWind (Tailwind CSS)
- **Language**: TypeScript

## \ud83d\ude80 Getting Started

### Prerequisites

- Node.js 18+
- Yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your device (or iOS Simulator / Android Emulator)

### Setup

1. **Clone and install dependencies:**
   ```bash
   cd mobile
   yarn install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

3. **Set up Supabase database:**
   - Go to your Supabase project SQL Editor
   - Run the entire `supabase-schema.sql` file
   - Create storage buckets: `avatars`, `campaign-media`, `message-attachments`, `registration-media`, `review-media`

4. **Start the development server:**
   ```bash
   yarn start
   ```

5. **Run on your device:**
   - Scan the QR code with Expo Go (Android) or Camera (iOS)
   - Or press `i` for iOS Simulator, `a` for Android Emulator

## \ud83d\udcc1 Project Structure

```
mobile/
\u251c\u2500\u2500 app/                      # Expo Router pages
\u2502   \u251c\u2500\u2500 (auth)/              # Auth screens (login, register)
\u2502   \u251c\u2500\u2500 (status)/            # Status screens (pending, rejected)
\u2502   \u251c\u2500\u2500 (tabs)/              # Main tab screens
\u2502   \u251c\u2500\u2500 _layout.tsx          # Root layout with splash
\u2502   \u2514\u2500\u2500 index.tsx            # Entry redirect
\u251c\u2500\u2500 assets/                   # App icons and images
\u251c\u2500\u2500 src/
\u2502   \u251c\u2500\u2500 components/          # Reusable UI components
\u2502   \u2502   \u251c\u2500\u2500 ui/              # Base UI components
\u2502   \u2502   \u2514\u2500\u2500 forms/           # Form components
\u2502   \u251c\u2500\u2500 constants/           # Theme, app constants
\u2502   \u251c\u2500\u2500 hooks/               # Custom React hooks
\u2502   \u251c\u2500\u2500 i18n/                # Translations (en, fa)
\u2502   \u251c\u2500\u2500 lib/                 # External library configs
\u2502   \u251c\u2500\u2500 services/            # API services
\u2502   \u2502   \u251c\u2500\u2500 supabase/        # Supabase client & services
\u2502   \u2502   \u2514\u2500\u2500 notifications.ts # Push notifications
\u2502   \u251c\u2500\u2500 store/               # Zustand stores
\u2502   \u251c\u2500\u2500 types/               # TypeScript types
\u2502   \u2514\u2500\u2500 utils/               # Utility functions
\u251c\u2500\u2500 .env.example              # Environment template
\u251c\u2500\u2500 app.config.ts             # Expo config
\u251c\u2500\u2500 package.json
\u251c\u2500\u2500 supabase-schema.sql       # Database schema
\u251c\u2500\u2500 tailwind.config.js
\u2514\u2500\u2500 tsconfig.json
```

## \ud83c\udfa8 Design System

### Colors
- **Background**: `#000000` (pure black)
- **Primary (Gold)**: `#D4AF37`
- **Foreground**: `#FFFFFF`
- **Surface**: `#1A1A1A`
- **Border**: Gold accent or `#333333`

### Theme Usage
```tsx
import { COLORS, SPACING, FONT_SIZES } from '@/constants';

<View style={{ backgroundColor: COLORS.background }}>
  <Text style={{ color: COLORS.primary.DEFAULT }}>Gold text</Text>
</View>
```

## \ud83d\udcf1 Screens

### Authentication
- `/login` - Username + password login
- `/register` - Role selection
- `/blogger` - Blogger registration form
- `/business` - Business registration form
- `/forgot-password` - Password reset

### Status
- `/pending` - Awaiting admin approval
- `/rejected` - Registration rejected
- `/blocked` - Account blocked

### Main App (Tabs)
- `/` - Home/Dashboard
- `/campaigns` - Browse & manage campaigns
- `/messages` - Conversations
- `/profile` - User profile & settings

## \ud83d\udd12 Authentication Flow

1. User registers with username, national ID, phone
2. Account created with `pending` status
3. Admin reviews and approves/rejects
4. Approved users can access the main app
5. Login uses internal email generated from username

## \ud83d\udddd\ufe0f Environment Variables

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |

## \ud83d\udcda API Reference

### Supabase Tables
- `profiles` - Base user profiles
- `blogger_profiles` - Blogger-specific data
- `business_profiles` - Business-specific data
- `campaigns` - Marketing campaigns
- `campaign_applications` - Blogger applications
- `conversations` - Chat conversations
- `messages` - Chat messages
- `notifications` - Push notifications
- `registration_requests` - Admin review queue

## \ud83e\uddea Testing

```bash
# Type check
yarn type-check

# Lint
yarn lint
```

## \ud83d\udce6 Building

```bash
# Development build
yarn build:dev

# Preview build (Android)
yarn build:preview

# Production build
yarn build:prod-android
yarn build:prod-ios
```

## \ud83d\udcdd Notes

- **RTL Support**: App fully supports Persian (Farsi) with RTL layout
- **Animated Splash**: Custom spinning logo animation on app launch
- **Offline Ready**: Zustand stores persist to AsyncStorage
- **Type Safe**: Full TypeScript with database types

## \ud83e\udd1d Contributing

1. Create a feature branch
2. Make your changes
3. Run type-check and lint
4. Submit a pull request

## \ud83d\udcc4 License

Private - All rights reserved

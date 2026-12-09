# PG Finder

A production-quality React Native + Expo mobile application for discovering, comparing, and managing Paying Guest (PG) accommodations with Firebase backend integration, Smart PG Match scoring, daily motivational quote notifications, and a native Android home-screen widget.

## Core Modules

### 1. Authentication & Role-Based Navigation
- Branded splash screen (`app/index.tsx`) with session restoration
- Role selection (`app/(auth)/welcome.tsx`): **PG Seeker** vs **PG Owner**
- Dedicated Seeker Signup (`signup-user.tsx`), Owner Signup (`signup-owner.tsx`), and Login (`login.tsx`) with `react-hook-form` + `zod` validation
- Automatic role-based routing (`(user)` tabs vs `(owner)` tabs) and clean sign-out

### 2. User (PG Seeker) Module
- **Home Dashboard (`app/(user)/home.tsx`)**: Location header with Change Location modal (GPS auto-detect + city/area search + curated hubs), Daily Motivational Quote card, Smart PG Match top picks, and Nearby Stays.
- **Explore & Map Discovery (`app/(user)/explore.tsx`)**: Full PG catalog with debounced search, comprehensive filter modal (Gender, AC/Non-AC, Food, Sharing types, Budget cap, Facilities, Sort order), and List / Interactive Map (`react-native-maps`) toggle.
- **PG Details (`app/pg/[id].tsx`)**: Swipeable multi-photo gallery with fullscreen lightbox, Smart Match breakdown card, room sharing & rent matrix, facilities grid, house rules, embedded map preview + directions, Call Owner action, Favourite toggle, and Compare toggle.
- **Favourites (`app/(user)/favourites.tsx`)**: Private user shortlist.
- **Compare PGs (`app/(user)/compare.tsx`)**: Side-by-side matrix for up to 3 PGs covering Smart Match %, monthly rent, deposit, distance, gender, AC, food, sharing options, notice period, and facilities.
- **Profile Management (`app/(user)/profile.tsx`)**: Edit personal details, update location, tune Smart Match preferences (`app/preferences.tsx`), schedule daily motivational quote notifications, and sync the Android widget.

### 3. PG Owner Module
- **Owner Dashboard (`app/(owner)/dashboard.tsx`)**: KPI summary cards (Total Listings, Active Listings, **Aggregate Favourite Count Only**, Average Rent), privacy assurance banner, live/paused toggle, preview, edit, and delete controls.
- **Add / Edit PG (`app/(owner)/add-pg.tsx`, `app/(owner)/edit-pg/[id].tsx`)**: Multi-photo gallery/camera picker (`expo-image-picker`) + Firebase Storage upload, GPS/address pin lookup, rent range, deposit, notice period, resident gender, AC/Non-AC, food plan, sharing types, facilities, and house rules.
- **Owner Profile (`app/(owner)/profile.tsx`)**: Edit owner/brand details, operating city, and notification settings.

### 4. Creative Feature: Smart PG Match Score
Each PG receives a transparent **0–100% Smart Match Score** computed against the seeker's profile preferences (`utils/smartMatch.ts`):
- **Budget Fit (30 pts)**
- **Location & Proximity (25 pts)**
- **Gender & Sharing Compatibility (20 pts)**
- **AC & Food Plan (15 pts)**
- **Amenities Match (10 pts)**

Every PG Detail page renders `SmartMatchBreakdownCard` showing the exact per-criterion score and plain-English explanation.

### 5. Notifications & Android Home-Screen Widget
- **New PG Alerts**: Triggers local/push alerts and records in-app notifications when owners publish new PG listings.
- **Daily Motivational Quotes**: Rotating quote deck (`utils/quotes.ts`) with daily scheduled notifications via `expo-notifications`.
- **Android Home-Screen Widget**: Custom Expo Config Plugin (`plugins/withPGWidget.js`) generates a native Kotlin `AppWidgetProvider` (`PGFinderWidgetProvider.kt`) + `PGWidgetModule.kt` bridge so the home-screen widget stays synced with today's motivational quote and the user's top Smart PG Match.

## Project Structure

```
PGFinder/
├── app/                # Expo Router routes ((auth), (user), (owner), pg/[id], preferences)
├── components/         # Reusable UI primitives and PG cards/modals
├── features/           # Domain modules (PGForm, filter utils, notification settings)
├── services/           # Auth, User, PG, Favourite, Image Upload, Location, Notifications, Widget
├── hooks/              # Custom React hooks (useDebounce)
├── store/              # Zustand global app state (useAppStore)
├── types/              # Strict TypeScript domain models
├── constants/          # Theme tokens (White & Deep Forest Green) and curated options
├── firebase/           # Firebase SDK config, firestore.rules, storage.rules
├── plugins/            # Expo config plugin for native Android home-screen widget
├── utils/              # Smart Match engine, quotes, validation schemas, seed data, formatting
├── eas.json            # EAS Build profiles (development, preview APK, production APK)
└── .env.example        # Environment variable template (zero hardcoded secrets)
```

## Quick Start

```bash
cd PGFinder
npm install
cp .env.example .env   # Optional: add your Firebase keys (runs in local Sandbox Mode if empty)
npx expo start
```

## Demo Accounts (Local Sandbox Mode)
When `.env` Firebase credentials are omitted, PG Finder runs in **Local Sandbox Mode** with `AsyncStorage` persistence and seeded listings:
- **Seeker Demo**: `seeker@pgfinder.demo` / `Password@123`
- **Owner Demo**: `owner@pgfinder.demo` / `Password@123`

On the Login screen (`app/(auth)/login.tsx`), tap **Seeker Demo** or **Owner Demo** to auto-fill credentials in one tap.

For live Firebase setup, see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md).

## Android Build & Installation

### Direct APK Download
Download the prebuilt signed Android APK directly from this repository:
- **[releases/PGFinder-v1.0.0.apk](./releases/PGFinder-v1.0.0.apk)** (`72.2 MB`, `arm64-v8a` & `x86_64`)

### Option A: EAS Build (Cloud APK)
1. Install and authenticate EAS CLI:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Build an installable Android APK (`preview` profile in `eas.json`):
   ```bash
   eas build -p android --profile preview
   ```
3. Download the `.apk` from the EAS build URL and install on Android.

### Option B: Local Android Prebuild + Gradle APK (Verified)
```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```
The signed release APK is generated at `android/app/build/outputs/apk/release/app-release.apk` (67,923,796 bytes). Install directly on an Android phone or emulator via `adb install android/app/build/outputs/apk/release/app-release.apk` or by transferring the `.apk` file to your device.

## Known Limitations
- **Firebase Cloud Messaging (FCM) Server Broadcasts**: Without a dedicated Firebase Cloud Functions backend or server key, new PG notifications are dispatched immediately on-device via `expo-notifications` and stored in the in-app notification center, while device push tokens are registered to `pushTokens/{uid}` for server-side fan-out.
- **Google Maps API Key on Android**: `react-native-maps` requires a Google Maps SDK API key (`android.config.googleMaps.apiKey` in `app.json`) for map tiles to render in standalone Android release builds.
- **Android Home-Screen Widget**: Requires a native Android build (`expo prebuild` / EAS Build APK); it is safely a no-op inside Expo Go or Web preview.
- **Local Sandbox Mode**: When `EXPO_PUBLIC_FIREBASE_*` keys are unset, data persists locally on the device via `AsyncStorage` rather than syncing across devices.

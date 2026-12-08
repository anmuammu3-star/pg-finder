# PG Finder — Project Report

## 1. Executive Summary
**PG Finder** is a dual-role React Native (Expo) mobile application tailored for students and young professionals searching for Paying Guest (PG) accommodations, paired with a privacy-preserving property management portal for PG owners. Designed with an Apple-inspired White & Deep Forest Green visual system (`#FFFFFF` / `#134632`), the app delivers end-to-end discovery, map exploration, multi-property comparison, explainable Smart PG Match scoring, daily motivational quote notifications, and a native Android home-screen widget.

## 2. Architecture & Tech Stack
- **Framework**: React Native `0.88.1` with Expo SDK `58` and Expo Router (`app/` file-based routing)
- **Language**: Strict TypeScript (`tsc --noEmit` verified with 0 errors)
- **State Management**: Zustand (`store/useAppStore.ts`)
- **Forms & Validation**: React Hook Form + Zod (`utils/validation.ts`)
- **Backend & Storage**: Firebase Authentication, Cloud Firestore, Firebase Storage (`firebase/config.ts`, `firebase/firestore.rules`, `firebase/storage.rules`), plus an automatic AsyncStorage Sandbox Mode when `.env` credentials are absent
- **Location & Maps**: `expo-location` (GPS + geocoding) and `react-native-maps`
- **Notifications**: `expo-notifications` + `expo-device`
- **Native Android Integration**: Custom Expo Config Plugin (`plugins/withPGWidget.js`) generating a Kotlin `AppWidgetProvider` and React Native bridge (`PGWidgetModule`)

## 3. Privacy-by-Design Enforcement
A core requirement of PG Finder is strict separation between seekers and PG owners:
1. **User Profiles (`users/{uid}`)**: Firestore rules lock reads and writes strictly to `request.auth.uid == userId`.
2. **Private Favourites (`users/{uid}/favourites/{pgId}`)**: Individual favourite records live inside each seeker's private subcollection.
3. **Aggregate Counts Only**: PG documents expose only a numeric `favouriteCount`. When a seeker toggles a favourite, the app atomically increments/decrements `favouriteCount` (`±1`), and Firestore rules block any other field modification by non-owners. Owners see only the aggregate count on their dashboard.

## 4. Creative Feature: Smart PG Match Score
To eliminate guesswork when comparing dozens of PGs, PG Finder computes an explainable **0–100% Smart Match Score** (`utils/smartMatch.ts`) across five weighted pillars:
1. **Budget Fit (30 points)**: Evaluates overlap between PG rent range and user budget.
2. **Location & Proximity (25 points)**: Haversine distance from the seeker's active neighborhood/GPS coordinates.
3. **Gender & Sharing Compatibility (20 points)**: Evaluates Boys/Girls/Unisex match and room sharing availability.
4. **AC & Food Plan (15 points)**: Compares AC/Non-AC and Veg/Non-Veg dining alignment.
5. **Amenities Match (10 points)**: Calculates overlap with the seeker's must-have facilities.

On every PG Detail screen, `SmartMatchBreakdownCard` displays each criterion's bar, numeric score, and plain-English explanation.

## 5. Verification Summary
- **TypeScript Static Analysis**: `tsc --noEmit` passed with 0 errors.
- **Expo Configuration & Diagnostics**: `expo config --type public` succeeded and `npx expo-doctor` passed `20/20` checks.
- **Native Android Prebuild & Release APK Build**:
  - `npx expo prebuild --platform android --no-install` succeeded (`withPGWidget` generated `PGFinderWidgetProvider.kt`, `PGWidgetModule.kt`, `PGWidgetPackage.kt`, and widget XML/layout resources).
  - Local Gradle release build (`./gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64`) succeeded (`BUILD SUCCESSFUL`), producing the installable APK at `android/app/build/outputs/apk/release/app-release.apk` (~64.8 MB).
  - Note on EAS Cloud Build: `eas.json` is configured with `development`, `preview` (APK), and `production` (APK) profiles; cloud `eas build` was not executed because `eas whoami` reported no active Expo account login on this machine.

## 6. Known Limitations
- Multi-device push broadcast for new PGs requires a server-side Cloud Function to fan out to stored `pushTokens/{uid}` documents; client-side alerts trigger locally immediately.
- Android `react-native-maps` requires a Google Maps API key configured in `app.json` for production map tiles on physical devices.
- Android Home-Screen Widget is active only in native builds (EAS APK / Gradle APK), not in Expo Go.

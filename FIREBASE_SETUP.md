# Firebase Configuration Instructions

PG Finder uses **Firebase Authentication**, **Cloud Firestore**, **Firebase Storage**, and **Device Push Token registration** without hardcoding any secrets in source code.

## 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `pg-finder-prod`).
2. Add a **Web App** inside Project Settings to obtain your client SDK configuration (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
3. Create `.env` inside `PGFinder/` from `.env.example`:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=1:123456:web:abcdef
   ```

## 2. Enable Authentication
1. In Firebase Console -> **Authentication** -> **Sign-in method**, enable **Email/Password**.
2. Optionally create demo accounts in Authentication + matching documents in `users/{uid}` (or simply sign up directly inside the app's **Seeker Signup** and **Owner Signup** screens).

## 3. Deploy Firestore Database & Security Rules
1. Create a **Cloud Firestore** database in production mode.
2. Copy the rules from [`firebase/firestore.rules`](./firebase/firestore.rules) into Firestore Rules and publish.
3. What these rules enforce:
   - `users/{userId}`: Only the authenticated user (`request.auth.uid == userId`) can read or edit their own profile. **PG owners can never read seeker personal details.**
   - `users/{userId}/favourites/{pgId}`: Private per-user shortlist. Owners cannot query which users favourited a PG.
   - `pgs/{pgId}`: Only `role == 'owner'` users can create listings with `ownerId == auth.uid` and `favouriteCount == 0`. Owners can only modify or delete their own PGs. Seekers toggling favourites can atomically change **only** `favouriteCount` by `+1` or `-1`.
   - `pushTokens/{userId}`: Private per-user device token document.

## 4. Deploy Firebase Storage & Security Rules
1. Enable **Firebase Storage**.
2. Copy the rules from [`firebase/storage.rules`](./firebase/storage.rules) into Storage Rules and publish.
3. Images uploaded by owners are stored under `pg-photos/{ownerId}/...` (10 MB max per image, `image/*` MIME types only).

## 5. Firestore Composite Indexes
If Firestore prompts for a composite index on the first query for active PGs ordered by `createdAt`:
- Collection: `pgs`
  - Index 1: `isActive` (`ASC`) + `createdAt` (`DESC`)
  - Index 2: `ownerId` (`ASC`) + `createdAt` (`DESC`)
Click the automatic index-creation URL printed in the Metro console or create both in **Firestore -> Indexes**.

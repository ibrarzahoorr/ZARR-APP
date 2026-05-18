# ZARR Mobile App

Cross-platform mobile shopping app for ZARR (zarr.com.pk) built with React Native.

## Tech Stack
- React Native 0.85+ (TypeScript)
- React Navigation 6
- Apollo Client (Shopify Storefront API)
- Zustand (state management)
- Firebase (push notifications)

## Setup
1. `npm install`
2. Copy `.env.example` to `.env`
3. Place `google-services.json` in `android/app/`
4. Place `GoogleService-Info.plist` in `ios/`

## Run
- Android: `npm run android`
- iOS: `npm run ios` (Mac required)

## Build
- Android Release: `npm run build:android:release`
- iOS Release: `npm run build:ios:release` (Mac required)

## Project Structure
```
src/
├── api/          # Shopify GraphQL client, queries, mutations, services
├── components/   # Reusable UI components
├── hooks/        # Custom React hooks
├── i18n/         # Translations (EN, DE, ES, FR, IT)
├── navigation/   # React Navigation setup
├── screens/      # Screen components
├── services/     # Push notifications, deep linking
├── store/        # Zustand stores (cart, auth, wishlist)
├── theme/        # Design tokens (colors, spacing, typography)
└── utils/        # Helper functions
```

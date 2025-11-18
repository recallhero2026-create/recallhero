# Expo SDK 54 Upgrade Notes

This document summarizes the minimal changes applied to move the frontend (apps/app) to Expo SDK 54 while preserving all existing RecallNet+ features.

## What Changed

- SDK/config:
  - apps/app/app.json: `sdkVersion` is set to `54.0.0` (unchanged if already set).

- Dependencies (apps/app/package.json):
  - react-native-web: ^0.19.0 → ~0.19.10 (align with Expo SDK 54 recommendations)
  - expo-modules-core: removed direct dependency (managed transitively by Expo)

- No changes to app logic, navigation, screen components, or backend URLs.

## Current Core Versions (SDK 54 compatible)

- expo: ~54.0.0
- react-native: 0.76.0
- react: 18.2.0
- react-dom: 18.2.0
- react-native-web: ~0.19.10

Other Expo-managed packages present and compatible with SDK 54:
- expo-camera: ~17.0.9
- expo-constants: ~18.0.10
- expo-file-system: ~19.0.17
- expo-secure-store: ~15.0.7
- expo-barcode-scanner: ^13.0.1

TypeScript and types (devDependencies):
- typescript: ^5.6.3
- @types/react: ^18.2.0
- @types/react-native: ^0.73.0

If Expo Doctor flags type version mismatches for your machine, consider aligning them with Expo’s suggestions. Otherwise, keep as-is to avoid unnecessary churn.

## Install / Clean Commands

Run these from the repo root:

```
# Reinstall app dependencies
yarn --cwd apps/app install

# Optional: clear Metro cache on first run after upgrade
yarn --cwd apps/app start -- --clear
```

If you prefer npm:

```
npm --prefix apps/app install
npm --prefix apps/app run start -- --clear
```

## Verification

1) Check Expo project state

```
yarn --cwd apps/app expo doctor
```

2) Start the app (web + Expo Go)

```
yarn --cwd apps/app start
```

Then in the Expo CLI UI:
- Press `w` to open in a web browser (ensure the app loads without errors)
- Scan the QR code with Expo Go on iOS/Android
  - Expected: Expo Go (SDK 54) opens the project without the previous SDK 51 incompatibility message

3) Smoke test critical features (no code changes were made to screens):
- Login
- Products list
- Add/Receipt flow
- BuyCheck
- Alerts
- Wishlist
- Household Sharing
- Settings

## Notes

- We removed the explicit `expo-modules-core` dependency to avoid version drift; it is brought in transitively by Expo-managed packages and is kept aligned by `expo install`.
- If you see any warnings about mismatched Expo package versions, run `expo install` for those specific packages from `apps/app` to align them to SDK 54.

## Follow-ups (optional)

- Before generating native builds, consider running `expo prebuild` if you are transitioning to the Bare workflow or adding native config that requires native files.
- Keep using `expo doctor` to spot any package mismatches.

---

Summary:
- Current SDK version: 54
- All existing features should compile and run under SDK 54
- No functional UI or API changes were made; only dependency/config adjustments necessary for SDK 54


# Attendly Student Portal — Mobile App

The student-facing mobile companion to the Attendly web app. Students sign in
and view their own attendance, exam results and fee records. Built with Expo,
React Native, TypeScript, Expo Router and NativeWind.

## Requirements

- Node.js 20+ (22 LTS recommended)
- npm
- Expo CLI via `npx expo`
- iOS Simulator (macOS) or Android Emulator for native development

## Setup

```bash
npm install
cp .env.example .env.local   # then set EXPO_PUBLIC_API_BASE_URL
npx expo start
```

`EXPO_PUBLIC_API_BASE_URL` must point at the Attendly web app that exposes the
student-scoped API. Public client config only — never put secrets here.

## Scripts

| Command              | What it does                              |
| -------------------- | ----------------------------------------- |
| `npm start`          | Start the Expo dev server                 |
| `npm run android`    | Run on Android                            |
| `npm run ios`        | Run on iOS                                |
| `npm run web`        | Run the web target (bundling check only)  |
| `npm run typecheck`  | TypeScript with `--noEmit`                |
| `npm run lint`       | Expo ESLint config                        |
| `npm test`           | Jest unit tests                           |
| `npm run test:ci`    | Jest in CI mode                           |

## Project structure

```txt
src/
  app/            # Expo Router routes (auth, tabs, detail screens)
  components/     # ui primitives and feature components
  constants/      # tabs, images, theme values
  hooks/          # TanStack Query data hooks
  lib/            # api, auth, query-client, validation, utils
  theme/          # colors and shadows
  types/          # shared domain types
```

## Auth and session

- Tokens are stored **only** in `expo-secure-store`.
- `lib/auth.ts` records `expiresAt` and exposes `hasValidSession()`; the entry
  route and tab gate drop expired sessions before rendering the app shell.
- A global `401` handler in `lib/query-client.ts` clears the session and cache
  and returns the student to sign-in.

`expo-secure-store` has no web implementation, so authenticated web flows are
not supported. The web target is used as a bundling/regression check.

## API layer

`lib/api.ts` centralizes the base URL, bearer token, JSON headers, a 15-second
timeout, and response validation. Every response is parsed with a Zod schema at
the boundary; malformed payloads become a friendly `ApiError`.

## Testing

```bash
npm test
npm run test:ci
```

Tests cover the money/date/status helpers, Zod schemas, the Secure Store session
layer, the API client (headers, errors, schema mismatch, timeout) and the
`Button` component. CI runs typecheck, lint and tests on every push and PR.


## Release (Play Store / App Store)

The app is configured for EAS Build + EAS Submit (eas.json, pp.json).
Production API URL is set to https://iqdaam.vercel.app for release builds.

### Prerequisites
- Expo account access to the configured project (owner/projectId in pp.json)
- 
px eas login
- Android: Google Play Console app created + Google service account key (JSON) for EAS Submit
- iOS: Apple Developer account, App Store Connect app record, and EAS-managed credentials (or your own)

### Build
`ash
# Android (Play Store AAB)
npx eas build --profile production --platform android

# iOS (App Store archive)
npx eas build --profile production --platform ios
`

For internal testing before store submission:
`ash
npx eas build --profile preview --platform android
npx eas build --profile preview --platform ios
`

### Submit
`ash
# Android (uploads to Play internal track as a draft by default - see eas.json)
npx eas submit --profile production --platform android

# iOS
npx eas submit --profile production --platform ios
`

### Store notes
- ndroid.versionCode / ios.buildNumber are managed locally and auto-incremented by production builds (eas.json).
- App identifiers: com.attendly.student (Android package / iOS bundle ID).
- Permissions are minimal: notifications + internet (no camera/location/background permissions).
- Push notifications require a real device and a build made with the configured EAS project.
- Before first public release, confirm store listing assets/metadata (screenshots, description, privacy policy/contact) in Play Console and App Store Connect.

> The app ships a light theme. Dark-mode tokens exist behind an explicit .dark
> ancestor but are intentionally not triggered by the OS setting.

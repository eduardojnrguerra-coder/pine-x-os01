# Pine X Pocket OS - EAS Setup Notes

This document prepares for EAS builds. It does not submit to stores and does not invent an EAS project ID.

## Current State

`app.json` has an empty EAS project ID placeholder. This is intentional until the project owner links the Expo project.

## Install And Login

```powershell
npm install --global eas-cli
eas login
```

## Link The Project

Run from the mobile project root:

```powershell
eas init
```

Then confirm `app.json` receives a real `extra.eas.projectId` from Expo. Do not paste a random value.

## Development Build

Use a development build when testing native permissions, notifications, contacts, calendar, file sharing, and any future RevenueCat/payment SDKs.

```powershell
eas build --profile development --platform android
eas build --profile development --platform ios
```

## Preview/Staging Build

```powershell
eas build --profile preview --platform android
eas build --profile preview --platform ios
```

## Production Build

Only run after the release checklist passes:

```powershell
eas build --profile production --platform android
eas build --profile production --platform ios
```

## Required Environment Variables

Mobile-safe public variables only:

```text
EXPO_PUBLIC_APP_ENV=production
EXPO_PUBLIC_AI_PROVIDER=gateway
EXPO_PUBLIC_AI_GATEWAY_URL=https://api.pinexsystems.co.za
EXPO_PUBLIC_SUPABASE_URL=SUPABASE_URL_REQUIRED
EXPO_PUBLIC_SUPABASE_ANON_KEY=SUPABASE_ANON_KEY_REQUIRED
```

Never put these in mobile public env:

```text
SUPABASE_SERVICE_ROLE_KEY
PAYMENT_PROVIDER_SECRET
REVENUECAT_SECRET_KEY
GOOGLE_CLIENT_SECRET
OLLAMA_BASE_URL for private production server
WEBHOOK_SECRET
```

## AI Warning

Direct Ollama development mode is only for local testing. Production must use:

```text
EXPO_PUBLIC_AI_PROVIDER=gateway
```

Production must never use localhost, 127.0.0.1, 192.168.x.x, 10.x.x.x, or 172.16-31.x.x as the app AI endpoint.

## Before Any EAS Build

```powershell
npm run validate
npx expo-doctor
npm audit --audit-level=low
```

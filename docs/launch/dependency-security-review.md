# Dependency Security Review

Last reviewed: 2026-06-18

## Current status

`npm audit --audit-level=low` currently reports:

- Low: 0
- Moderate: 35
- High: 0
- Critical: 0

A safe patch-level fix was applied for the previous `esbuild` low-severity advisory by pinning `esbuild@0.28.1` in dev dependencies. Expo dependency alignment now passes `npx expo install --check` and `npx expo-doctor`.

## Remaining findings

The remaining findings are transitive moderate advisories in the Expo SDK 54 / Jest Expo toolchain:

- Expo toolchain: `expo`, `expo-router`, `expo-constants`, `expo-linking`, `expo-notifications`, `@expo/*`, `postcss`, `xcode`, `uuid`
- Jest toolchain: `jest`, `jest-expo`, `babel-jest`, `jest-snapshot`, `@jest/*`, `js-yaml`
- React Native test/build chain: `react-native` via Jest/Babel tooling

## Why these were not force-fixed

`npm audit fix --dry-run` showed that the remaining fixes would require one or more breaking dependency moves, including upgrading Expo toward SDK 56 or installing an incompatible older `jest-expo` version. For this launch-foundation pass, forcing those changes would create higher risk than the advisories because it could destabilize the React Native / Expo SDK 54 app.

Do not run `npm audit fix --force` on this project without planning a full Expo SDK upgrade and device regression test cycle.

## Current mitigation

- CI runs typecheck, lint, Jest tests, Expo export, and Expo Doctor.
- No service-role keys, payment secrets, or private AI URLs should be committed.
- Direct Ollama mode is guarded by feature flags and should not be enabled in production.
- App-owned analytics/error logging should avoid customer private data.

## Recommended follow-up

1. Keep the app on Expo SDK 54 for the current beta once validation is green.
2. Schedule a separate dependency upgrade pass for Expo SDK 55/56.
3. Re-run `npm audit`, `npx expo-doctor`, `npm run validate`, and physical device tests after the SDK upgrade.
4. Revisit `jest-expo` versions only as part of that SDK-aligned upgrade.

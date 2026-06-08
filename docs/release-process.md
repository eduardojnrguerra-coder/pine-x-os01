# Pine X Pocket OS Release Process

This checklist prepares Pine X Pocket OS for safer Expo/EAS releases.

## Development

1. Test locally on a phone or emulator.
2. Run `npm run typecheck`.
3. Run `npm run build`.
4. Test onboarding.
5. Test New Job.
6. Test customers.
7. Test quotes and invoices.
8. Test Money Waiting.
9. Test Help Tips.
10. Test Report a Problem.
11. Test App Health.

## Staging

1. Deploy to a staging build/channel.
2. Test signup/onboarding.
3. Test job creation.
4. Test quotes.
5. Test invoices.
6. Test AI.
7. Test import.
8. Test custom automation request.
9. Test public business profile.
10. Confirm direct Ollama LAN URLs are not used.
11. Confirm debug screens are hidden unless explicitly enabled.

## Production

1. Release only after the checklist passes.
2. Use clear release notes.
3. Monitor safe error logs after release.
4. Monitor support reports.
5. Monitor analytics events without private customer data.
6. If a bad update happens, roll back or republish the last stable update.

## Release Checklist

- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.
- [ ] App Health shows no production safety warnings.
- [ ] No secret keys are present in `EXPO_PUBLIC` variables.
- [ ] Direct Ollama is disabled in production.
- [ ] Public profile does not expose private business records.
- [ ] Support report flow saves locally.
- [ ] Error boundary fallback works.
- [ ] Data & Backup placeholder is visible.
- [ ] QA Mode is hidden from normal users.

## EAS Update Notes

Do not configure production EAS updates until release channels, staging builds, rollback ownership, and monitoring are confirmed. Use staging first, then promote only after manual phone testing.

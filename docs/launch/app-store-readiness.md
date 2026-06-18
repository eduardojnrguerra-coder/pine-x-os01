# Pine X Pocket OS - App Store Readiness Checklist

Status: Phase 0 controlled beta readiness. Do not treat this as public-launch approval.

## App Identity

- App name: Pine X Pocket OS
- Slug: pine-x-pocket-os
- Version: 1.0.0
- Apple bundle identifier: com.pinexsystems.pocketos
- Android package name: com.pinexsystems.pocketos
- EAS project ID: EAS_PROJECT_ID_REQUIRED
- Owner must not insert a fake EAS project ID.

## Build Numbers

- iOS build number: IOS_BUILD_NUMBER_REQUIRED
- Android version code: ANDROID_VERSION_CODE_REQUIRED
- Release channel/profile: DEVELOPMENT_PREVIEW_PRODUCTION_REQUIRED

## Visual Assets

- App icon verification: REQUIRED
- Android adaptive icon foreground: REQUIRED
- Android adaptive icon background: configured color `#0F2D22`; foreground asset still needs verification.
- Splash screen asset: REQUIRED
- App Store screenshots: REQUIRED
- Play Store screenshots: REQUIRED

## Required Public URLs

- Privacy policy URL: PRIVACY_POLICY_URL_REQUIRED
- Support URL: SUPPORT_URL_REQUIRED
- Terms URL: TERMS_URL_REQUIRED
- Account deletion URL/process: ACCOUNT_DELETION_PROCESS_REQUIRED
- Export-my-data process: EXPORT_MY_DATA_PROCESS_REQUIRED

## Permission Explanations

### Notifications

Pine X Pocket OS uses reminders for jobs, quote follow-ups, unpaid invoices, customer follow-ups, recurring service reminders, and daily business summaries.

### Photos

Pine X Pocket OS lets users choose a business logo and later add job photos. Users should be able to skip photo/logo setup.

### Contacts

Pine X Pocket OS can import contacts as customers only after user permission. Imported data must remain scoped to the current user/business.

### Calendar

Pine X Pocket OS can add jobs to the user's calendar only after permission. Calendar sync must be optional.

## AI Data Handling Disclosure

AI features must not expose private Ollama URLs in production. Production AI must use the Pine X AI Gateway. AI prompts should avoid unnecessary customer private data, bank details, ID numbers, full imported files, and full invoice line items.

Placeholder disclosure: AI_DATA_HANDLING_DISCLOSURE_REQUIRED

## App Store Privacy Answers

Prepare answers for:

- Contact info collected
- User content/business data collected
- Diagnostics collected
- Analytics collected
- Whether data is linked to user identity
- Whether data is used for tracking
- Data retention period
- Deletion/export process

Final answers required before submission: APP_STORE_PRIVACY_ANSWERS_REQUIRED

## Play Store Data Safety Answers

Prepare answers for:

- Personal info
- Financial/payment info, if payment links/billing are added later
- Photos/files, if job photos/logo uploads are enabled
- App activity and diagnostics
- Data encryption in transit
- Data deletion request process

Final answers required before submission: PLAY_STORE_DATA_SAFETY_REQUIRED

## Test Account Instructions

- Test account email: TEST_ACCOUNT_EMAIL_REQUIRED
- Test account password: TEST_ACCOUNT_PASSWORD_REQUIRED
- Demo data reset instructions: SETTINGS_RESET_DEMO_DATA_STEPS_REQUIRED
- Subscription testing notes: SUBSCRIPTION_TESTING_NOTES_REQUIRED

## Production Environment Verification

Before production release, verify:

- `EXPO_PUBLIC_APP_ENV=production`
- `EXPO_PUBLIC_AI_PROVIDER=gateway`
- No `EXPO_PUBLIC_OLLAMA_BASE_URL` points to localhost, 127.0.0.1, 192.168.x.x, 10.x.x.x, or 172.16-31.x.x.
- Supabase service role key is not in the mobile app.
- Payment provider secrets are not in the mobile app.
- RevenueCat/App Store/Google Play private keys are not in the mobile app.
- `npx expo-doctor` passes.
- `npm run validate` passes.

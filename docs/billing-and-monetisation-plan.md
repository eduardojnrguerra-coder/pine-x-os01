# Pine X Pocket OS Billing And Monetisation Plan

## Current Beta

- Billing is mocked locally.
- No real payment is charged in the app.
- Upgrade buttons save interest locally so Pine X can follow up.
- Tester Tools can switch between Free, Starter, Pro, Team, and Founding 100 states.
- No real Apple, Google, RevenueCat, Stripe, or AI provider keys are stored in the mobile app.

## Plans

- Free: R0, small limits, basic reminders, subtle Pine X Pocket OS branding.
- Starter: R99/month, unlimited daily admin, basic calendar, remove document branding, 30 AI messages/month.
- Pro: R199/month, AI assistant, AI job creation, smart automations, import assistant, VAT/tax invoice mode, 300 AI messages/month.
- Team: R399/month, Pro plus team placeholders, shared jobs, technician view placeholder, 1,000 AI messages/month.
- Founding 100: R99/month while subscribed, unlocks Pro features, early access, priority feedback, setup/import help, Founding Member badge.
- Extra AI Pack: R49 for 500 extra AI messages, placeholder only.
- Done-for-you setup: R999 to R2,999 once-off, request form only.

## Future Store Billing

- Production iOS should use App Store in-app purchases/subscriptions.
- Production Android should use Google Play Billing for in-app features/subscriptions.
- RevenueCat may be used later to simplify entitlement sync across stores.
- Subscriptions must unlock entitlements from verified purchases.
- A backend should verify receipts before granting paid entitlements.
- AI usage should be enforced server-side before paid AI is connected.

## Future Product IDs

- `com.pinex.pocketos.starter.monthly`
- `com.pinex.pocketos.pro.monthly`
- `com.pinex.pocketos.team.monthly`
- `com.pinex.pocketos.pro.yearly`
- `com.pinex.pocketos.ai_pack_500`

## Security Rules

- Do not put paid AI API keys in the mobile app.
- Future paid AI must go through a Pine X backend.
- Do not expose Ollama publicly without authentication.
- Sensitive import protection stays active for all plans.
- Do not log sensitive documents, IDs, bank details, or raw OCR text.

## Production TODO

- Connect verified App Store and Google Play subscriptions.
- Add receipt verification backend.
- Move upgrade interests, feedback, referrals, and Founding 100 requests to a secure backend.
- Add production privacy policy and support URLs.
- Add real PDF export and sharing.
- Add production push notification credentials.

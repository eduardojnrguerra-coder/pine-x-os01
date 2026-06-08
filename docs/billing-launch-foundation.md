# Pine X Pocket OS Billing Launch Foundation

## Plans

- Free: R0.
- Starter: R99/month.
- Pro: R199/month.
- Team: R399/month.
- Founding 100: Pro features for R99/month while subscribed.

Custom service revenue is separate from app subscriptions:

- Quick Automations from R2,500 once-off.
- Custom Integrations from R5,000 once-off.
- Full Pine X Systems builds from R10,000+.

## Provider Strategy

The mobile app uses a subscription provider abstraction.

Current provider:

- `mockSubscriptionProvider`

Future providers:

- RevenueCat
- App Store subscriptions
- Google Play subscriptions
- Backend-verified checkout

Future backend endpoints:

- `GET /billing/subscription`
- `POST /billing/create-checkout`
- `POST /billing/webhook`
- `POST /billing/restore`
- `GET /billing/entitlements`

## Security Rules

- Do not put private billing keys in the mobile app.
- Do not put service role keys in `EXPO_PUBLIC`.
- Do not put payment provider secrets in app config.
- RevenueCat/App Store/Google Play webhook handling must run on the backend.
- Production entitlements must not trust local app state only.
- Subscription records must always include `userId` and `businessId`.
- Future Supabase billing tables must use Row Level Security.

## Downgrade Rules

When a user downgrades or billing expires:

- Keep all existing customers, jobs, invoices, quotes, documents, and settings.
- Do not delete data.
- Allow viewing existing records.
- Allow export.
- Restrict creating new records if over Free limits.
- Restrict paid-only features until billing is active again.

User-facing copy:

`Your data is safe. Upgrade again to continue using paid features.`

## Privacy-Safe Analytics

Allowed billing events:

- `pricing_screen_viewed`
- `upgrade_modal_shown`
- `upgrade_started`
- `upgrade_cancelled`
- `plan_changed`
- `subscription_restored`
- `usage_limit_reached`
- `founding_100_viewed`
- `billing_status_warning_shown`

Never send:

- Customer names
- Phone numbers
- Addresses
- Invoice contents
- Bank details
- Payment card details
- Provider subscription IDs
- Provider customer IDs


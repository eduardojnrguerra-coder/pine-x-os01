# Pine X Pocket OS - Test Plan

## Daily Developer Validation

Run before any commit:

```powershell
npm run typecheck
npm run build
npx expo-doctor
```

After scripts are added:

```powershell
npm run validate
```

## Phone Smoke Test

Use a development build for full native behavior. Expo Go is useful for fast UI checks, but notifications, contacts, calendar, sharing, and production-like native modules should be tested in a dev build.

### Fresh User

1. Reset demo data.
2. Open app.
3. Start onboarding.
4. Choose trade.
5. Enter name and business name.
6. Add first customer/job.
7. Skip notifications.
8. Land on Home.
9. Confirm first job is visible.
10. Close/reopen app and confirm persistence.

### Job-To-Cash

1. Tap New Job.
2. Use recent customer or add new customer.
3. Pick template.
4. Choose Today/Tomorrow.
5. Save.
6. Open job detail.
7. Mark job done.
8. Create invoice.
9. Preview invoice.
10. Share/copy invoice message.
11. Confirm Money Waiting updates.

### Documents

1. Create quote.
2. Add line item.
3. Preview.
4. Mark sent.
5. Convert quote to invoice.
6. Mark invoice sent.
7. Mark paid.
8. Test VAT off: title should be Invoice and show VAT not charged.
9. Test VAT on: title should be Tax Invoice and show VAT summary.

### Assistant

1. Ask: What must I do today?
2. Ask: Who owes me money?
3. Paste messy job text.
4. Confirm Create Job card appears.
5. Create job.
6. Ask for custom workflow and confirm Request Quick Automation appears.
7. Restart app and confirm no duplicate key warning.

### Settings/Trust

1. Open App Health.
2. Copy debug info and verify no customer/private data.
3. Submit Report a Problem.
4. Open Help & Guides.
5. Open Public Business Profile, edit, preview, share/copy link.
6. Open Request a Quick Automation, submit request.
7. Open Data & Backup and export JSON when implemented.

### Security/Cloud

1. Sign up with user A.
2. Create business A/customer/job.
3. Sign out.
4. Sign up with user B.
5. Confirm user B cannot see user A data.
6. Submit public request to business A.
7. Confirm public cannot read private requests.
8. Confirm RLS blocks cross-business reads.

## Regression Checklist

- No horizontal overflow on narrow phone.
- No stuck loading screens.
- No placeholders in non-beta customer-facing paths.
- No direct Ollama URL in production build.
- No service role key in mobile app env.
- No customer private data in analytics/debug info.
- No duplicate React keys in chat or document line items.

# Pine X Pocket OS - UX And Accessibility Audit

## UX Verdict

The core UX direction is good: daily action, Money Waiting, fast New Job, job detail, and plain language. The risk is feature creep in Settings and placeholder-heavy advanced surfaces.

## Low-Tech User Fit

| Screen/Flow | Score | Notes |
|---|---:|---|
| Onboarding | 8/10 | Good low-tech first-job flow. Country/currency/referral may be too early. |
| Home | 7/10 | Strong daily-action structure. Needs careful ordering after activation. |
| New Job | 8.5/10 | Fast, template-based, reduced typing. |
| Job Detail | 7.5/10 | Rich and useful; ensure it does not become dense. |
| Money | 6.5/10 | Good hook; too many placeholder actions reduce trust. |
| Assistant | 7/10 | Action-first; needs clearer demo/full AI states. |
| Settings | 5.5/10 | Too many entries for non-technical users. |
| Public Profile | 6.5/10 | Useful, but backend not real yet. |

## Accessibility Findings

### P1

- App has many icon buttons, but not all custom components were verified for accessibility labels.
- Settings has high cognitive load and too many similarly weighted buttons.
- Placeholder alerts can confuse older users because they appear like broken features.

### P2

- Some small button labels in dense cards may wrap or truncate unpredictably.
- Help icons are a strong idea but should be sparse and consistent.
- Date entry still uses manual text for Pick date; a proper date picker/dev build path would help.
- Success states exist but could be more consistent after quote/invoice actions.

## Copy/Wording Risks

Avoid before launch:

- “placeholder” in user-facing flows.
- “mock” in user-facing flows unless clearly beta/tester-only.
- “lead captured” wording for Pine X Systems.
- Technical terms like OAuth/webhook without help text.

Use:

- “Coming soon” only when the feature is intentionally unavailable.
- “Saved on this phone” for local mode.
- “Synced” only when cloud sync has actually succeeded.
- “Request help from Pine X Systems” for custom work.

## Empty State Quality

Good examples in current product direction:

- No jobs yet. Add your first one in about 20 seconds.
- No money waiting. Completed jobs and unpaid invoices will appear here.

Needed improvements:

- Every empty state should have exactly one primary next action.
- Settings empty/placeholder states should explain whether a feature is beta, coming soon, or needs setup.

## Recommended UX Fix Order

1. Hide or beta-label incomplete placeholder actions.
2. Simplify Settings into fewer high-level sections.
3. Make Home prioritize Today/Money after activation is partly complete.
4. Replace manual Pick date text with a safer selector when feasible.
5. Add accessibility labels to all custom icon/help/action components.
6. Add a “What is real in this beta?” screen for testers.

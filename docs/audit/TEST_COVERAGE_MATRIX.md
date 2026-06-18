# Pine X Pocket OS - Test Coverage Matrix

## Current Validation

| Validation | Status | Evidence |
|---|---:|---|
| TypeScript | Pass | `npm run typecheck` completed |
| Expo export | Pass | `npm run build` ran `expo export` successfully |
| Expo Doctor | Fail | 3 checks failed |
| Lint | Missing | `npm run lint` missing |
| Unit tests | Missing | `npm test` missing |
| E2E scripts | Present but not executed | `.maestro/*.yaml` exists |
| CI | Missing | No `.github` workflow found |

## Existing Maestro Flows

| Flow file | Purpose | Current status |
|---|---|---|
| `.maestro/onboarding-first-job.yaml` | First-time setup and first job | Not wired to CI |
| `.maestro/quick-job-flow.yaml` | Fast job creation | Not wired to CI |
| `.maestro/job-detail-flow.yaml` | Job detail flow | Not wired to CI |
| `.maestro/invoice-vat-flow.yaml` | Invoice/VAT flow | Not wired to CI |
| `.maestro/assistant-flow.yaml` | Assistant flow | Not wired to CI |
| `.maestro/settings-reset-flow.yaml` | Reset/demo settings | Not wired to CI |
| `.maestro/automation-flow.yaml` | Automation request flow | Not wired to CI |
| `.maestro/full-smoke-test.yaml` | Broad smoke check | Not wired to CI |

## Priority Automated Tests To Add

### P0

1. Onboarding creates first customer/job and persists after restart.
2. Home renders without overflow on narrow device width.
3. Job detail opens from Home and Jobs, mark done changes actions.
4. Quote/invoice calculation tests including VAT registered and non-VAT cases.
5. Free plan limit tests for customers, active jobs, and monthly documents.
6. Assistant chat ID uniqueness and persisted duplicate repair.
7. Supabase scope tests: every saved business record has userId/businessId.
8. AI provider safety tests: production cannot use direct Ollama LAN/private URL.

### P1

1. Public business profile edit/preview/share.
2. Custom automation request submit/save/sync queue.
3. Support report save and safe debug info.
4. Help Tip article display and AI help article reuse.
5. Notification permission never traps onboarding.
6. Data export includes only current business data.
7. App Health copy debug info excludes private data.

## Manual Phone Test Plan Required Before Beta

- Fresh install in Expo Go or dev build.
- Reset demo data.
- Complete onboarding without notifications.
- Create job in under 30 seconds.
- Mark job complete.
- Create invoice from completed job.
- Open Money Waiting and verify amount/action.
- Use Assistant to create job from messy text.
- Open Settings > Public Business Profile > Preview/share.
- Submit Request a Quick Automation.
- Submit Report a Problem.
- Restart app and verify persistence.

## Recommended Scripts

```json
{
  "validate": "npm run typecheck && npm run lint && npm run build",
  "lint": "eslint . --ext .ts,.tsx",
  "test": "jest --passWithNoTests"
}
```

Start with a placeholder test script only if Jest setup would slow the first release gate. The goal is to make CI impossible to ignore.

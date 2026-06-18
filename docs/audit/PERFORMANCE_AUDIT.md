# Pine X Pocket OS - Performance Audit

## Bundle/Build Result

`npm run build` completed with Expo export. The JS bundle builds, but this is not the same as a full native EAS build.

## Main Performance Risks

### P1: Large central AppContext

- Location: `src/state/AppContext.tsx`
- Observed: 1,000+ lines, many actions, whole-state persistence, many domains.
- Risk: Broad rerenders, difficult regression control, accidental persistence of too much data.
- Fix: Split into domain stores/repositories: jobs, customers, documents, billing, AI, settings, sync.

### P1: Assistant screen complexity

- Location: `app/(tabs)/assistant.tsx`
- Observed: Nearly 1,000 lines with intent parsing, rendering, actions, local AI logic.
- Risk: Slow iteration, fragile UI, hard testing.
- Fix: Extract intent helpers, message list, action cards, composer, and AI orchestration.

### P1: Timestamp ID generation outside chat

- Location: `src/state/AppContext.tsx`, `app/jobs/[id].tsx`, `src/lib/ai/rag.ts`, `src/lib/ai/memory.ts`
- Observed: Many records use `Date.now()` and sometimes no random suffix.
- Risk: Duplicate IDs during fast actions/imports, possible React key warnings or data overwrite.
- Fix: Add shared `createRecordId(prefix)` helper using UUID/fallback.

### P2: React keys based on display text

Examples:

- `app/documents/[id].tsx` line items use `key={item.description}`.
- Help article steps use `key={step}`.
- Setup rows use `key={title}`.

Risk: Duplicate display text can cause render warnings or stale rows.

### P2: Large local state serialization

- Observed: Entire AppState is JSON stringified to AsyncStorage on every state change after hydration.
- Risk: Slow saves as data grows.
- Fix: Debounce persistence, split storage keys by domain, and persist only changed domains.

### P2: Search/filter computations in render

- Several screens compute filters inline from full arrays.
- Fine for beta data, but may lag with thousands of customers/jobs/documents.
- Fix later with memoized selectors and pagination/virtualized lists.

## Good Practices Already Present

- `FlatList` is used for Assistant chat.
- Button text wraps and respects max width.
- Expo export succeeds.
- Local-first saves give fast perceived performance.

## Performance Roadmap

1. Fix native dependency health first.
2. Add ID helper and key cleanup.
3. Split AppContext persistence by domain.
4. Extract Assistant into smaller components.
5. Add profiling on a low-end Android phone.
6. Add seeded data stress tests: 500 customers, 500 jobs, 500 documents.

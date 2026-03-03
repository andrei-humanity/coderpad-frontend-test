# Membership Manager

A dashboard for managing memberships and subscriptions — built with Next.js, Zustand, React Query, and Tailwind CSS.

## Getting Started

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # Run test suite
```

## Your Task

**Add a membership collections feature.** Requirements:

- Users can create named collections (with a name and color)
- Memberships can be assigned to one or more collections
- The dashboard can be filtered by collection
- Collections can be managed (create, rename, delete)
- Collection badges appear on each membership card

Follow the existing patterns. Design decisions about data model, state management, and component composition are yours.

Use any AI tools you want. **Think out loud** we care more about your decisions, not just the result.

## Architecture Overview

### State Management — Zustand with FilterEngine

The store (`lib/store/membership-store.ts`) uses a **strategy-based filter system**. Filters are registered as named predicates:

```
registerFilter(key, predicate) → setFilterValue(key, value) → getFilteredMemberships()
```

The `FilterBar` component renders controls by reading registered filter keys. This is the single way data gets filtered in the app.

### Components — Compound MembershipCard

`components/membership-card/` uses the compound component pattern with internal React context:

```tsx
<MembershipCard membership={m}>
  <MembershipCard.Header />
  <MembershipCard.Body />
  <MembershipCard.Footer>
    <MembershipCard.RenewalDate />
  </MembershipCard.Footer>
</MembershipCard>
```

Each slot accesses membership data via `useMembershipCard()` — no props drilling.

### Data Fetching — React Query + Sync Hook

- `use-memberships.ts` — React Query wrapper for fetching memberships
- `use-membership-sync.ts` — syncs query data into the Zustand store
- `membership-queries.ts` — centralized query key factory

### Mutations — Centralized Action System

`use-membership-actions.ts` uses a discriminated union pattern:

```typescript
type MembershipAction =
  | { type: "activate"; membershipId: string }
  | { type: "deactivate"; membershipId: string }
  | { type: "updateTier"; membershipId: string; tier: string }
```

All mutations go through `execute(action)` with optimistic updates and rollback handled in the store.

## Project Structure

```
app/                              # Next.js app router
├── globals.css                   # Tailwind theme
├── layout.tsx                    # Root layout + providers
├── page.tsx                      # Dashboard page
└── providers.tsx                 # QueryClient + store sync
components/
├── ui/                           # Base UI components (Badge, Button, Dialog, Input, Select)
├── membership-card/              # Compound component (context + slots)
│   ├── context.ts                # MembershipCardContext + useMembershipCard()
│   └── index.tsx                 # Root + all slot components
├── filter-bar.tsx                # Reads registered filters, renders controls
├── membership-list.tsx           # Filtered list from store
└── add-membership-dialog.tsx
lib/
├── store/membership-store.ts     # Zustand — FilterEngine + optimistic updates
├── hooks/                        # React Query hooks + sync + actions
├── queries/                      # Centralized query keys
├── types/membership.ts           # Type definitions
├── mock-api/handler.ts           # In-memory API with simulated latency
└── utils.ts                      # cn() + formatDate()
__tests__/                        # Existing test suite (30 tests)
```

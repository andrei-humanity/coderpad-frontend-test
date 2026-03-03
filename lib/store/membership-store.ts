import { create } from "zustand";
import { Membership, MembershipAction } from "@/lib/types/membership";

/**
 * Filter predicate function. Receives an item and the current filter value.
 * Returns true if the item passes the filter.
 */
export type FilterPredicate<T> = (item: T, value: unknown) => boolean;

interface MembershipStore {
  // --- Data (synced from React Query via useMembershipSync) ---
  memberships: Membership[];
  setMemberships: (items: Membership[]) => void;

  // --- Filter Engine ---
  // Strategy-based filtering. Each filter is a registered predicate.
  // FilterBar renders controls by iterating filterPredicates.keys().
  // To add a new filter, call registerFilter() — do NOT create parallel state.
  filterPredicates: Map<string, FilterPredicate<Membership>>;
  activeFilterValues: Map<string, unknown>;

  registerFilter: (key: string, predicate: FilterPredicate<Membership>) => void;
  setFilterValue: (key: string, value: unknown) => void;
  clearFilter: (key: string) => void;
  clearAllFilters: () => void;

  /** THE way components get filtered data. Applies all active filters. */
  getFilteredMemberships: () => Membership[];

  // --- Selectors ---
  getMembershipById: (id: string) => Membership | undefined;
  getActiveCount: () => number;
  getByStatus: (status: string) => Membership[];

  // --- Optimistic Updates ---
  // Used by useMembershipActions for instant UI feedback.
  // When adding new action types, extend the switch in optimisticUpdate().
  optimisticUpdate: (action: MembershipAction) => void;
  revertOptimistic: (previous: Membership) => void;
}

export const useMembershipStore = create<MembershipStore>()((set, get) => {
  // Pre-register the "status" filter
  const initialPredicates = new Map<string, FilterPredicate<Membership>>();
  initialPredicates.set("status", (membership, value) => {
    if (!value || value === "all") return true;
    return membership.status === (value as string);
  });

  return {
    // --- Data ---
    memberships: [],
    setMemberships: (items) => set({ memberships: items }),

    // --- Filter Engine ---
    filterPredicates: initialPredicates,
    activeFilterValues: new Map(),

    registerFilter: (key, predicate) =>
      set((state) => {
        const next = new Map(state.filterPredicates);
        next.set(key, predicate);
        return { filterPredicates: next };
      }),

    setFilterValue: (key, value) =>
      set((state) => {
        const next = new Map(state.activeFilterValues);
        next.set(key, value);
        return { activeFilterValues: next };
      }),

    clearFilter: (key) =>
      set((state) => {
        const next = new Map(state.activeFilterValues);
        next.delete(key);
        return { activeFilterValues: next };
      }),

    clearAllFilters: () => set({ activeFilterValues: new Map() }),

    getFilteredMemberships: () => {
      const { memberships, filterPredicates, activeFilterValues } = get();
      return memberships.filter((membership) => {
        for (const [key, predicate] of filterPredicates) {
          const value = activeFilterValues.get(key);
          if (value !== undefined && !predicate(membership, value)) {
            return false;
          }
        }
        return true;
      });
    },

    // --- Selectors ---
    getMembershipById: (id) => get().memberships.find((m) => m.id === id),
    getActiveCount: () => get().memberships.filter((m) => m.status === "active").length,
    getByStatus: (status) => get().memberships.filter((m) => m.status === status),

    // --- Optimistic Updates ---
    optimisticUpdate: (action) =>
      set((state) => {
        const memberships = state.memberships.map((m) => {
          if (m.id !== action.membershipId) return m;

          switch (action.type) {
            case "activate":
              return { ...m, status: "active" as const };
            case "deactivate":
              return { ...m, status: "expired" as const };
            case "updateTier":
              return { ...m, tier: action.tier };
            default:
              return m;
          }
        });
        return { memberships };
      }),

    revertOptimistic: (previous) =>
      set((state) => ({
        memberships: state.memberships.map((m) =>
          m.id === previous.id ? previous : m,
        ),
      })),
  };
});

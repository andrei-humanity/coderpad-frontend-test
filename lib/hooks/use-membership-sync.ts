import { useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useMembershipsQuery } from "./use-memberships";
import { useMembershipStore } from "@/lib/store/membership-store";
import { membershipKeys } from "@/lib/queries/membership-queries";

/**
 * Bridges React Query (fetching) and Zustand (storage).
 * Fetches memberships via React Query, syncs to Zustand store.
 *
 * This pattern separates concerns:
 * - React Query: when to fetch, caching, background refetch
 * - Zustand: filtered views, selectors, optimistic updates
 *
 * Mount this ONCE at the layout level. Components read from the store.
 */
export function useMembershipSync() {
  // Select only the setter to avoid re-renders on data changes
  const setMemberships = useMembershipStore((s) => s.setMemberships);
  const query = useMembershipsQuery();

  // Sync fetched data to Zustand store
  useEffect(() => {
    if (query.data) {
      setMemberships(query.data);
    }
  }, [query.data, setMemberships]);

  const refresh = useCallback(() => {
    query.refetch();
  }, [query]);

  const invalidate = useCallback(() => {
    const queryClient = useQueryClient();
    queryClient.invalidateQueries({ queryKey: membershipKeys.all });
  }, []);

  return {
    isLoading: query.isLoading,
    error: query.error?.message ?? null,
    refresh,
  };
}

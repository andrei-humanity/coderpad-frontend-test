import { useQuery } from "@tanstack/react-query";
import { membershipKeys } from "@/lib/queries/membership-queries";
import { mockApi } from "@/lib/mock-api/handler";
import { Membership } from "@/lib/types/membership";

/**
 * React Query hook for fetching memberships.
 * Components should NOT use this directly for reading data —
 * use useMembershipStore().getFilteredMemberships() instead.
 * This hook is used by useMembershipSync to populate the store.
 */
export function useMembershipsQuery() {
  return useQuery<Membership[]>({
    queryKey: membershipKeys.list(),
    queryFn: () => mockApi.listMemberships(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

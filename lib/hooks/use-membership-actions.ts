import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "@/lib/mock-api/handler";
import { useMembershipStore } from "@/lib/store/membership-store";
import { membershipKeys } from "@/lib/queries/membership-queries";
import { MembershipAction } from "@/lib/types/membership";

/**
 * Centralized mutation hook for ALL membership operations.
 * Uses a discriminated union (MembershipAction) to route actions.
 *
 * Features:
 * - Optimistic updates via Zustand store
 * - Automatic rollback on error
 * - Query cache invalidation on success
 *
 * When adding new operations, extend:
 * 1. MembershipAction union in types/membership.ts
 * 2. The switch in mockApi.executeAction()
 * 3. The switch in store.optimisticUpdate()
 *
 * Do NOT create separate mutation hooks — all mutations go through here.
 */
export function useMembershipActions() {
  const queryClient = useQueryClient();
  const store = useMembershipStore();

  const mutation = useMutation({
    mutationFn: async (action: MembershipAction) => {
      return mockApi.executeAction(action);
    },

    onMutate: async (action) => {
      // Cancel in-flight queries to prevent overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: membershipKeys.list() });

      const previous = store.getMembershipById(action.membershipId);
      if (previous) {
        store.optimisticUpdate(action);
      }
      return { previous };
    },

    onError: (_err, _action, context) => {
      // Rollback on failure
      if (context?.previous) {
        store.revertOptimistic(context.previous);
      }
    },

    onSettled: () => {
      // Re-sync from server
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
    },
  });

  return {
    execute: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}

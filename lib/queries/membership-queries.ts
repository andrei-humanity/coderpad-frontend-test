/**
 * Centralized query keys for all membership queries.
 * Single source of truth — prevents key mismatches across hooks.
 */
export const membershipKeys = {
  all: ["memberships"] as const,
  list: () => [...membershipKeys.all, "list"] as const,
  detail: (id: string) => [...membershipKeys.all, "detail", id] as const,
} as const;

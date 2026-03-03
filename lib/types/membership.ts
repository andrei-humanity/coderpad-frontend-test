export type MembershipStatus = "active" | "expired" | "pending";
export type MembershipTier = "basic" | "premium" | "vip";
export type MembershipCategory = "entertainment" | "fitness" | "food" | "travel" | "finance";

export interface Membership {
  id: string;
  name: string;
  provider: string;
  status: MembershipStatus;
  tier: MembershipTier;
  category: MembershipCategory;
  renewalDate: string | null;
  createdAt: string;
}

export interface CreateMembershipInput {
  name: string;
  provider: string;
  tier: MembershipTier;
  category: MembershipCategory;
  renewalDate?: string;
}

/**
 * Discriminated union for all membership mutations.
 * This is the SINGLE way to mutate membership data.
 * When adding new operations, extend this union — do NOT
 * create separate mutation hooks.
 */
export type MembershipAction =
  | { type: "activate"; membershipId: string }
  | { type: "deactivate"; membershipId: string }
  | { type: "updateTier"; membershipId: string; tier: MembershipTier };

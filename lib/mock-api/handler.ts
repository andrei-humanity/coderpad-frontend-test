import { Membership, CreateMembershipInput, MembershipAction } from "@/lib/types/membership";
import { SEED_MEMBERSHIPS } from "./seed-data";

/**
 * In-memory mock API. Simulates network latency.
 * This replaces a real backend — candidates don't need to run a server.
 */

let memberships: Membership[] = [...SEED_MEMBERSHIPS];
let nextId = 9;

function delay(ms: number = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockApi = {
  async listMemberships(): Promise<Membership[]> {
    await delay(400);
    return [...memberships];
  },

  async getMembership(id: string): Promise<Membership | null> {
    await delay(200);
    return memberships.find((m) => m.id === id) ?? null;
  },

  async createMembership(input: CreateMembershipInput): Promise<Membership> {
    await delay(300);
    const membership: Membership = {
      id: `mem_${String(nextId++).padStart(3, "0")}`,
      name: input.name,
      provider: input.provider,
      status: "pending",
      tier: input.tier,
      category: input.category,
      renewalDate: input.renewalDate ?? null,
      createdAt: new Date().toISOString().split("T")[0],
    };
    memberships.push(membership);
    return membership;
  },

  async executeAction(action: MembershipAction): Promise<Membership> {
    await delay(300);
    const id = action.membershipId;
    const idx = memberships.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error(`Membership ${id} not found`);

    switch (action.type) {
      case "activate":
        memberships[idx] = { ...memberships[idx], status: "active" };
        break;
      case "deactivate":
        memberships[idx] = { ...memberships[idx], status: "expired" };
        break;
      case "updateTier":
        memberships[idx] = { ...memberships[idx], tier: action.tier };
        break;
    }

    return memberships[idx];
  },

  /** Reset to seed data — useful for tests */
  _reset(): void {
    memberships = [...SEED_MEMBERSHIPS];
    nextId = 9;
  },
};

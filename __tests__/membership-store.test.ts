import { describe, it, expect, beforeEach } from "vitest";
import { useMembershipStore } from "@/lib/store/membership-store";
import { Membership } from "@/lib/types/membership";

const MOCK_MEMBERSHIPS: Membership[] = [
  {
    id: "mem_001",
    name: "Netflix",
    provider: "Netflix",
    status: "active",
    tier: "premium",
    category: "entertainment",
    renewalDate: "2026-04-15",
    createdAt: "2025-01-10",
  },
  {
    id: "mem_002",
    name: "Planet Fitness",
    provider: "Planet Fitness",
    status: "expired",
    tier: "basic",
    category: "fitness",
    renewalDate: null,
    createdAt: "2025-02-01",
  },
  {
    id: "mem_003",
    name: "Costco",
    provider: "Costco",
    status: "active",
    tier: "basic",
    category: "food",
    renewalDate: "2026-06-01",
    createdAt: "2024-06-01",
  },
];

describe("MembershipStore", () => {
  beforeEach(() => {
    // Reset store between tests
    const store = useMembershipStore.getState();
    store.setMemberships([]);
    store.clearAllFilters();
  });

  describe("data management", () => {
    it("stores and retrieves memberships", () => {
      useMembershipStore.getState().setMemberships(MOCK_MEMBERSHIPS);

      const store = useMembershipStore.getState();
      expect(store.memberships).toHaveLength(3);
      expect(store.getMembershipById("mem_001")?.name).toBe("Netflix");
    });

    it("returns undefined for non-existent membership", () => {
      const store = useMembershipStore.getState();
      expect(store.getMembershipById("mem_999")).toBeUndefined();
    });

    it("counts active memberships", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);
      expect(store.getActiveCount()).toBe(2);
    });
  });

  describe("FilterEngine", () => {
    it("has status filter pre-registered", () => {
      const store = useMembershipStore.getState();
      expect(store.filterPredicates.has("status")).toBe(true);
    });

    it("returns all memberships when no filter is active", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);
      expect(store.getFilteredMemberships()).toHaveLength(3);
    });

    it("filters by status", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);
      store.setFilterValue("status", "active");
      expect(store.getFilteredMemberships()).toHaveLength(2);
    });

    it("filters by status = expired", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);
      store.setFilterValue("status", "expired");

      const filtered = store.getFilteredMemberships();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe("Planet Fitness");
    });

    it("shows all when status = 'all'", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);
      store.setFilterValue("status", "all");
      expect(store.getFilteredMemberships()).toHaveLength(3);
    });

    it("clears a specific filter", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);
      store.setFilterValue("status", "active");
      expect(store.getFilteredMemberships()).toHaveLength(2);

      store.clearFilter("status");
      expect(store.getFilteredMemberships()).toHaveLength(3);
    });

    it("allows registering new filters", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);

      store.registerFilter("category", (m, value) => {
        if (!value || value === "all") return true;
        return m.category === (value as string);
      });

      store.setFilterValue("category", "entertainment");
      expect(store.getFilteredMemberships()).toHaveLength(1);
      expect(store.getFilteredMemberships()[0].name).toBe("Netflix");
    });

    it("applies multiple filters simultaneously", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);

      store.registerFilter("tier", (m, value) => {
        if (!value || value === "all") return true;
        return m.tier === (value as string);
      });

      store.setFilterValue("status", "active");
      store.setFilterValue("tier", "basic");

      const filtered = store.getFilteredMemberships();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe("Costco");
    });
  });

  describe("optimistic updates", () => {
    it("activates a membership optimistically", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);

      store.optimisticUpdate({ type: "activate", membershipId: "mem_002" });
      expect(store.getMembershipById("mem_002")?.status).toBe("active");
    });

    it("deactivates a membership optimistically", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);

      store.optimisticUpdate({ type: "deactivate", membershipId: "mem_001" });
      expect(store.getMembershipById("mem_001")?.status).toBe("expired");
    });

    it("updates tier optimistically", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);

      store.optimisticUpdate({
        type: "updateTier",
        membershipId: "mem_002",
        tier: "vip",
      });
      expect(store.getMembershipById("mem_002")?.tier).toBe("vip");
    });

    it("reverts an optimistic update", () => {
      const store = useMembershipStore.getState();
      store.setMemberships(MOCK_MEMBERSHIPS);

      const previous = store.getMembershipById("mem_001")!;
      store.optimisticUpdate({ type: "deactivate", membershipId: "mem_001" });
      expect(store.getMembershipById("mem_001")?.status).toBe("expired");

      store.revertOptimistic(previous);
      expect(store.getMembershipById("mem_001")?.status).toBe("active");
    });
  });
});

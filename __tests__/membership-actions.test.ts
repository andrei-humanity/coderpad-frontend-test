import { describe, it, expect, beforeEach } from "vitest";
import { mockApi } from "@/lib/mock-api/handler";

describe("Mock API", () => {
  beforeEach(() => {
    mockApi._reset();
  });

  it("lists seed memberships", async () => {
    const memberships = await mockApi.listMemberships();
    expect(memberships.length).toBeGreaterThan(0);
    expect(memberships[0]).toHaveProperty("id");
    expect(memberships[0]).toHaveProperty("status");
  });

  it("gets a single membership", async () => {
    const membership = await mockApi.getMembership("mem_001");
    expect(membership).not.toBeNull();
    expect(membership!.name).toBe("Netflix Premium");
  });

  it("returns null for non-existent membership", async () => {
    const membership = await mockApi.getMembership("mem_999");
    expect(membership).toBeNull();
  });

  it("creates a new membership", async () => {
    const created = await mockApi.createMembership({
      name: "HBO Max",
      provider: "HBO",
      tier: "premium",
      category: "entertainment",
    });

    expect(created.id).toMatch(/^mem_/);
    expect(created.status).toBe("pending");
    expect(created.name).toBe("HBO Max");
  });

  it("activates a membership", async () => {
    const result = await mockApi.executeAction({
      type: "activate",
      membershipId: "mem_005", // Costco — expired
    });
    expect(result.status).toBe("active");
  });

  it("deactivates a membership", async () => {
    const result = await mockApi.executeAction({
      type: "deactivate",
      membershipId: "mem_001", // Netflix — active
    });
    expect(result.status).toBe("expired");
  });

  it("updates tier", async () => {
    const result = await mockApi.executeAction({
      type: "updateTier",
      membershipId: "mem_002",
      tier: "vip",
    });
    expect(result.tier).toBe("vip");
  });

  it("throws on non-existent membership", async () => {
    await expect(
      mockApi.executeAction({ type: "activate", membershipId: "mem_999" }),
    ).rejects.toThrow("Membership mem_999 not found");
  });
});

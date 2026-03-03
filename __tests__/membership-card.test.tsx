import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MembershipCard } from "@/components/membership-card";
import { Membership } from "@/lib/types/membership";

const MOCK_MEMBERSHIP: Membership = {
  id: "mem_001",
  name: "Netflix Premium",
  provider: "Netflix",
  status: "active",
  tier: "premium",
  category: "entertainment",
  renewalDate: "2026-04-15",
  createdAt: "2025-01-10",
};

describe("MembershipCard", () => {
  it("renders the membership name in Header", () => {
    render(
      <MembershipCard membership={MOCK_MEMBERSHIP}>
        <MembershipCard.Header />
      </MembershipCard>,
    );
    expect(screen.getByText("Netflix Premium")).toBeInTheDocument();
  });

  it("renders status badge in Header", () => {
    render(
      <MembershipCard membership={MOCK_MEMBERSHIP}>
        <MembershipCard.Header />
      </MembershipCard>,
    );
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("renders provider and tier in Body", () => {
    render(
      <MembershipCard membership={MOCK_MEMBERSHIP}>
        <MembershipCard.Body />
      </MembershipCard>,
    );
    expect(screen.getByText(/Netflix/)).toBeInTheDocument();
    expect(screen.getByText(/Premium tier/)).toBeInTheDocument();
  });

  it("renders renewal date when present", () => {
    render(
      <MembershipCard membership={MOCK_MEMBERSHIP}>
        <MembershipCard.Footer>
          <MembershipCard.RenewalDate />
        </MembershipCard.Footer>
      </MembershipCard>,
    );
    expect(screen.getByText(/Renews/)).toBeInTheDocument();
  });

  it("does not render renewal date when null", () => {
    const noRenewal = { ...MOCK_MEMBERSHIP, renewalDate: null };
    render(
      <MembershipCard membership={noRenewal}>
        <MembershipCard.Footer>
          <MembershipCard.RenewalDate />
        </MembershipCard.Footer>
      </MembershipCard>,
    );
    expect(screen.queryByText(/Renews/)).not.toBeInTheDocument();
  });

  it("renders category badge via Provider slot", () => {
    render(
      <MembershipCard membership={MOCK_MEMBERSHIP}>
        <MembershipCard.Footer>
          <MembershipCard.Provider />
        </MembershipCard.Footer>
      </MembershipCard>,
    );
    expect(screen.getByText("entertainment")).toBeInTheDocument();
  });

  it("composes all slots together", () => {
    render(
      <MembershipCard membership={MOCK_MEMBERSHIP}>
        <MembershipCard.Header />
        <MembershipCard.Body />
        <MembershipCard.Footer>
          <MembershipCard.Provider />
          <MembershipCard.RenewalDate />
        </MembershipCard.Footer>
      </MembershipCard>,
    );

    expect(screen.getByText("Netflix Premium")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText(/Premium tier/)).toBeInTheDocument();
    expect(screen.getByText("entertainment")).toBeInTheDocument();
    expect(screen.getByText(/Renews/)).toBeInTheDocument();
  });
});

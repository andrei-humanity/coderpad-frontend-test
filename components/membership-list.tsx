"use client";

import { useMembershipStore } from "@/lib/store/membership-store";
import { MembershipCard } from "@/components/membership-card";

export function MembershipList() {
  const getFilteredMemberships = useMembershipStore((s) => s.getFilteredMemberships);
  const memberships = getFilteredMemberships();

  if (memberships.length === 0) {
    return (
      <div className="text-center py-12 text-[var(--color-muted-foreground)]">
        <p className="text-lg font-medium">No memberships found</p>
        <p className="text-sm mt-1">Try adjusting your filters or add a new membership.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {memberships.map((m) => (
        <MembershipCard key={m.id} membership={m}>
          <MembershipCard.Header />
          <MembershipCard.Body />
          <MembershipCard.Footer>
            <MembershipCard.Provider />
            <MembershipCard.RenewalDate />
          </MembershipCard.Footer>
        </MembershipCard>
      ))}
    </div>
  );
}

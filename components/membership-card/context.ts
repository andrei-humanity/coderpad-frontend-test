"use client";

import { createContext, useContext } from "react";
import { Membership } from "@/lib/types/membership";

/**
 * Internal context for the MembershipCard compound component.
 * Slots use useMembershipCard() to access the current membership
 * without prop-drilling.
 *
 * When adding new slots (e.g., for collections, actions, etc.),
 * create a new component that calls useMembershipCard() and
 * attach it as MembershipCard.YourSlot = YourComponent.
 */
export const MembershipCardContext = createContext<Membership | null>(null);

export function useMembershipCard(): Membership {
  const ctx = useContext(MembershipCardContext);
  if (!ctx) {
    throw new Error(
      "useMembershipCard must be used within a <MembershipCard> component. " +
        "Wrap your slot component inside <MembershipCard>.",
    );
  }
  return ctx;
}

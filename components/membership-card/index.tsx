"use client";

import { ReactNode } from "react";
import { MembershipCardContext, useMembershipCard } from "./context";
import { Membership } from "@/lib/types/membership";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";

// --- Root ---
interface MembershipCardProps {
  membership: Membership;
  children: ReactNode;
  className?: string;
}

function MembershipCardRoot({ membership, children, className }: MembershipCardProps) {
  return (
    <MembershipCardContext.Provider value={membership}>
      <div
        className={cn(
          "rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-4 space-y-3 transition-shadow hover:shadow-md",
          className,
        )}
      >
        {children}
      </div>
    </MembershipCardContext.Provider>
  );
}

// --- Slots ---

function Header() {
  const m = useMembershipCard();
  return (
    <div className="flex items-start justify-between gap-2">
      <h3 className="font-semibold text-sm leading-tight">{m.name}</h3>
      <StatusBadge />
    </div>
  );
}

function Body() {
  const m = useMembershipCard();
  const tierLabel = m.tier.charAt(0).toUpperCase() + m.tier.slice(1);
  return (
    <p className="text-sm text-[var(--color-muted-foreground)]">
      {m.provider} &middot; {tierLabel} tier
    </p>
  );
}

function Footer({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 pt-2 border-t border-[var(--color-border)] flex-wrap">
      {children}
    </div>
  );
}

function StatusBadge() {
  const m = useMembershipCard();
  const variantMap = {
    active: "success",
    expired: "destructive",
    pending: "warning",
  } as const;
  return (
    <Badge variant={variantMap[m.status]}>
      {m.status.charAt(0).toUpperCase() + m.status.slice(1)}
    </Badge>
  );
}

function ProviderBadge() {
  const m = useMembershipCard();
  return (
    <Badge variant="secondary">{m.category}</Badge>
  );
}

function RenewalDate() {
  const m = useMembershipCard();
  if (!m.renewalDate) return null;
  return (
    <span className="text-xs text-[var(--color-muted-foreground)]">
      Renews {formatDate(m.renewalDate)}
    </span>
  );
}

// --- Compose ---
const MembershipCard = Object.assign(MembershipCardRoot, {
  Header,
  Body,
  Footer,
  Status: StatusBadge,
  Provider: ProviderBadge,
  RenewalDate,
});

export { MembershipCard, useMembershipCard };

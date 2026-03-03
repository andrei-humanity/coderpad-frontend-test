"use client";

import { useState } from "react";
import { FilterBar } from "@/components/filter-bar";
import { MembershipList } from "@/components/membership-list";
import { AddMembershipDialog } from "@/components/add-membership-dialog";
import { Button } from "@/components/ui/button";
import { useMembershipStore } from "@/lib/store/membership-store";

export default function DashboardPage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const getActiveCount = useMembershipStore((s) => s.getActiveCount);
  const totalCount = useMembershipStore((s) => s.memberships.length);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Memberships</h1>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            {getActiveCount()} active of {totalCount} total
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>Add Membership</Button>
      </div>

      {/* Filters */}
      <FilterBar />

      {/* Membership Grid */}
      <MembershipList />

      {/* Add Dialog */}
      <AddMembershipDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
      />
    </main>
  );
}

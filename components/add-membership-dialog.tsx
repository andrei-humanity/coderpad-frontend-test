"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { mockApi } from "@/lib/mock-api/handler";
import { useQueryClient } from "@tanstack/react-query";
import { membershipKeys } from "@/lib/queries/membership-queries";
import type { MembershipTier, MembershipCategory } from "@/lib/types/membership";

interface AddMembershipDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AddMembershipDialog({ open, onClose }: AddMembershipDialogProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("");
  const [tier, setTier] = useState<MembershipTier>("basic");
  const [category, setCategory] = useState<MembershipCategory>("entertainment");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !provider.trim()) return;

    setIsSubmitting(true);
    try {
      await mockApi.createMembership({ name, provider, tier, category });
      queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      setName("");
      setProvider("");
      setTier("basic");
      setCategory("entertainment");
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-lg font-semibold">Add Membership</h2>

        <div className="space-y-2">
          <label className="text-sm font-medium">Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Netflix Premium" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Provider</label>
          <Input value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="Netflix" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">Tier</label>
            <Select
              value={tier}
              onChange={(e) => setTier(e.target.value as MembershipTier)}
              options={[
                { value: "basic", label: "Basic" },
                { value: "premium", label: "Premium" },
                { value: "vip", label: "VIP" },
              ]}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as MembershipCategory)}
              options={[
                { value: "entertainment", label: "Entertainment" },
                { value: "fitness", label: "Fitness" },
                { value: "food", label: "Food" },
                { value: "travel", label: "Travel" },
                { value: "finance", label: "Finance" },
              ]}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !name.trim() || !provider.trim()}>
            {isSubmitting ? "Adding..." : "Add Membership"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

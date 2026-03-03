"use client";

import { useMembershipStore } from "@/lib/store/membership-store";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

/**
 * Renders filter controls by reading registered filters from the store.
 * When a new filter is registered via store.registerFilter(),
 * it automatically appears here (for known filter types).
 *
 * Currently supports:
 * - "status" filter: dropdown with all/active/expired/pending
 *
 * To add new filters, register them in the store and add a
 * rendering case in the filterControls map below.
 */

const filterControls: Record<
  string,
  { label: string; options: { value: string; label: string }[] }
> = {
  status: {
    label: "Status",
    options: [
      { value: "all", label: "All statuses" },
      { value: "active", label: "Active" },
      { value: "expired", label: "Expired" },
      { value: "pending", label: "Pending" },
    ],
  },
};

export function FilterBar() {
  const filterPredicates = useMembershipStore((s) => s.filterPredicates);
  const activeFilterValues = useMembershipStore((s) => s.activeFilterValues);
  const setFilterValue = useMembershipStore((s) => s.setFilterValue);
  const clearAllFilters = useMembershipStore((s) => s.clearAllFilters);

  const registeredKeys = Array.from(filterPredicates.keys());
  const hasActiveFilters = activeFilterValues.size > 0;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {registeredKeys.map((key) => {
        const control = filterControls[key];
        if (!control) return null; // Unknown filter — candidate must add UI for new filters

        return (
          <div key={key} className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-[var(--color-muted-foreground)]">
              {control.label}
            </label>
            <Select
              options={control.options}
              value={(activeFilterValues.get(key) as string) ?? "all"}
              onChange={(e) => setFilterValue(key, e.target.value)}
              className="w-36"
            />
          </div>
        );
      })}

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearAllFilters}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

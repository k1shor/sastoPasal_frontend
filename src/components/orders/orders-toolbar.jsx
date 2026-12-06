'use client';

import { cn } from '@/lib/utils';
import { STATUS_TABS } from '@/components/orders/order-display';
import { SearchInput } from '@/components/shared/table-states';

export function OrdersToolbar({ counts, status, search, onStatusChange, onSearchChange }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div
        role="tablist"
        aria-label="Filter orders by status"
        className="flex w-full gap-1 overflow-x-auto rounded-full bg-muted p-1 [scrollbar-width:none] lg:mx-0 lg:w-auto [&::-webkit-scrollbar]:hidden"
      >
        {STATUS_TABS.map((tab) => {
          const active = status === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusChange(tab.value)}
              className={cn(
                'flex shrink-0 cursor-pointer items-center gap-2 rounded-[22px] px-4 py-3 text-base font-semibold whitespace-nowrap transition-colors',
                active
                  ? 'bg-card text-primary shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
              <span className="text-sm font-normal">{counts[tab.value] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search orders or products…"
        label="Search orders"
        className="lg:w-64 lg:shrink-0"
      />
    </div>
  );
}

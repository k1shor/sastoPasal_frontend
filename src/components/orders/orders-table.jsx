'use client';

import { useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { useGetOrdersQuery } from '@/store/api/orders-api';
import { EmptyState, ErrorState, NoResultsState } from '@/components/shared/table-states';
import { countOrdersByStatus, filterOrders } from '@/components/orders/order-display';
import { OrderRow } from '@/components/orders/order-row';
import { OrderTableHead } from '@/components/orders/order-table-head';
import { OrdersPagination } from '@/components/orders/orders-pagination';
import { OrdersTableSkeleton } from '@/components/orders/orders-table-skeleton';
import { OrdersToolbar } from '@/components/orders/orders-toolbar';

const PER_PAGE = 5;

export function OrdersTable() {
  const { data, isLoading, isError, refetch } = useGetOrdersQuery();
  const orders = useMemo(() => data?.data ?? [], [data]);

  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => filterOrders(orders, status, search), [orders, status, search]);
  const counts = useMemo(() => countOrdersByStatus(orders), [orders]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const visible = filtered.slice(start, start + PER_PAGE);

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setPage(1);
  };

  if (isLoading) return <OrdersTableSkeleton />;
  if (isError)
    return (
      <ErrorState
        title="Could not load orders"
        description="Something went wrong while fetching your orders. Try again."
        onRetry={refetch}
      />
    );
  if (orders.length === 0)
    return (
      <EmptyState
        icon={ClipboardList}
        title="No orders yet"
        description="New orders will show up here as soon as customers place them."
      />
    );

  return (
    <section className="flex flex-col gap-4">
      <OrdersToolbar
        counts={counts}
        status={status}
        search={search}
        onStatusChange={changeStatus}
        onSearchChange={changeSearch}
      />

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <table className="w-full text-sm">
          <OrderTableHead />
          {visible.length > 0 && (
            <tbody>
              {visible.map((order) => (
                <OrderRow key={order._id} order={order} />
              ))}
            </tbody>
          )}
        </table>

        {filtered.length === 0 && (
          <NoResultsState
            title="No data available"
            description="No orders match this search or status filter. Try another term."
            actionLabel="Clear filters"
            onClear={clearFilters}
          />
        )}

        <OrdersPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
      </div>
    </section>
  );
}

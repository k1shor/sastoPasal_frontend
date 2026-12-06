'use client';

import { useMemo, useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { OrdersPagination } from '@/components/orders/orders-pagination';
import {
  EmptyState,
  ErrorState,
  NoResultsState,
  SearchInput,
} from '@/components/shared/table-states';
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  firstProduct,
  formatDate,
  productLabel,
  shortId,
} from '@/components/orders/order-display';
import { SalesSummary } from '@/components/sales/sales-summary';
import { useGetOrdersQuery } from '@/store/api/orders-api';

const PER_PAGE = 5;

// A sale is a completed order. Until the backend exposes a dedicated sales
// report, completed orders are the source of truth (orderStatus === 'delivered').
function completedOnly(orders) {
  return orders
    .filter((order) => order.orderStatus === 'delivered')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function matchesSearch(sale, query) {
  if (!query) return true;

  const haystack = [
    sale._id,
    sale.shippingAddress?.fullName,
    sale.shippingAddress?.city,
    ...sale.items.map((item) => productLabel(item)),
  ];

  return haystack.some((value) => value?.toLowerCase().includes(query));
}

function SalesTableHead() {
  return (
    <thead>
      <tr className="bg-primary/10 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <th scope="col" className="px-2 py-3.5 text-left whitespace-nowrap sm:px-4">
          Sale
        </th>
        <th scope="col" className="px-2 py-3.5 text-left sm:px-4">
          Product
        </th>
        <th scope="col" className="hidden px-4 py-3.5 text-left md:table-cell">
          Customer
        </th>
        <th scope="col" className="hidden px-4 py-3.5 text-left lg:table-cell">
          Units
        </th>
        <th scope="col" className="hidden px-4 py-3.5 text-left xl:table-cell">
          Payment
        </th>
        <th scope="col" className="px-2 py-3.5 text-right sm:px-4">
          Total
        </th>
      </tr>
    </thead>
  );
}

function SalesRow({ sale }) {
  const payment = PAYMENT_STATUS[sale.paymentStatus] ?? {
    label: sale.paymentStatus,
    className: 'text-muted-foreground',
  };
  const method = PAYMENT_METHOD[sale.paymentMethod] ?? sale.paymentMethod ?? '—';
  const units = sale.items.reduce((sum, item) => sum + item.quantity, 0);
  const product = firstProduct(sale);
  const extraItems = sale.items.length - 1;

  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-2 py-3 align-middle sm:px-4">
        <p className="font-medium whitespace-nowrap text-foreground" title={sale._id}>
          {shortId(sale._id)}
        </p>
        <p className="mt-0.5 text-xs whitespace-nowrap text-muted-foreground">
          {formatDate(sale.createdAt)}
        </p>
      </td>

      <td className="px-2 py-3 align-middle sm:px-4">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-muted-foreground sm:size-9">
            {product?.image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={product.image} alt={product.name} className="size-full object-cover" />
            ) : (
              <ReceiptText className="size-4" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0">
            <p className="max-w-[110px] truncate font-medium text-foreground sm:max-w-[220px]">
              {product?.name || productLabel(sale.items[0])}
              {extraItems > 0 && (
                <span className="ml-1 font-normal text-muted-foreground">+{extraItems}</span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground lg:hidden">
              {units} {units === 1 ? 'unit' : 'units'}
            </p>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 align-middle md:table-cell">
        <p className="max-w-[180px] truncate font-medium text-foreground">
          {sale.shippingAddress?.fullName || 'Guest'}
        </p>
        <p className="mt-0.5 max-w-[180px] truncate text-xs text-muted-foreground">
          {[sale.shippingAddress?.phone, sale.shippingAddress?.city].filter(Boolean).join(' · ') ||
            '—'}
        </p>
      </td>

      <td className="hidden px-4 py-3 align-middle lg:table-cell">
        <p className="text-sm whitespace-nowrap text-foreground">
          {units} {units === 1 ? 'unit' : 'units'}
        </p>
      </td>

      <td className="hidden px-4 py-3 align-middle xl:table-cell">
        <p className="flex flex-wrap items-center gap-x-1.5 text-sm whitespace-nowrap text-foreground">
          <span>{method}</span>
          <span className={cn('font-medium', payment.className)}>{payment.label}</span>
        </p>
      </td>

      <td className="px-2 py-3 text-right align-middle sm:px-4">
        <span className="text-sm font-semibold whitespace-nowrap text-foreground">
          Rs. {sale.totalAmount.toLocaleString('en-IN')}
        </span>
        <span className="mt-1 flex flex-wrap justify-end gap-x-1 text-xs xl:hidden">
          <span className="text-muted-foreground">
            {sale.paymentMethod === 'cod' ? 'COD' : method}
          </span>
          <span className={cn('font-medium', payment.className)}>{payment.label}</span>
        </span>
      </td>
    </tr>
  );
}

function TableSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Loading sales">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <table className="w-full">
          <SalesTableHead />
          <tbody>
            {Array.from({ length: PER_PAGE }).map((_, row) => (
              <tr key={row} className="border-t border-border">
                <td className="px-2 py-3 sm:px-4">
                  <Skeleton className="h-4 w-14" />
                  <Skeleton className="mt-2 h-3 w-16" />
                </td>
                <td className="px-2 py-3 sm:px-4">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <Skeleton className="size-8 shrink-0 rounded-full sm:size-9" />
                    <Skeleton className="h-4 w-24 sm:w-40" />
                  </div>
                </td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <Skeleton className="h-4 w-28" />
                </td>
                <td className="hidden px-4 py-3 lg:table-cell">
                  <Skeleton className="h-4 w-12" />
                </td>
                <td className="hidden px-4 py-3 xl:table-cell">
                  <Skeleton className="h-4 w-28" />
                </td>
                <td className="px-2 py-3 sm:px-4">
                  <Skeleton className="ml-auto h-4 w-16" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <span className="sr-only">Loading sales…</span>
    </div>
  );
}

export function SalesTable() {
  const { data, isLoading, isError, refetch } = useGetOrdersQuery();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const sales = useMemo(() => completedOnly(data?.data ?? []), [data]);
  const query = search.trim().toLowerCase();
  const filtered = useMemo(
    () => sales.filter((sale) => matchesSearch(sale, query)),
    [sales, query],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const visible = filtered.slice(start, start + PER_PAGE);

  if (isLoading) return <TableSkeleton />;

  if (isError) {
    return (
      <ErrorState
        title="Could not load sales"
        description="Something went wrong while fetching completed orders. Try again."
        onRetry={() => refetch()}
      />
    );
  }

  if (sales.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No completed sales yet"
        description="Orders show up here once they are delivered."
      />
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <SalesSummary sales={sales} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {filtered.length} of {sales.length} completed {sales.length === 1 ? 'sale' : 'sales'}
        </p>

        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search sales…"
          label="Search sales"
          className="sm:w-64"
        />
      </div>

      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <table className="w-full text-sm">
          <SalesTableHead />
          {visible.length > 0 && (
            <tbody>
              {visible.map((sale) => (
                <SalesRow key={sale._id} sale={sale} />
              ))}
            </tbody>
          )}
        </table>

        {filtered.length === 0 && (
          <NoResultsState
            title="No matching sales"
            description={`Nothing matches “${search.trim()}”. Try another order number, customer or product.`}
            actionLabel="Clear search"
            onClear={() => setSearch('')}
          />
        )}

        <OrdersPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
      </div>
    </section>
  );
}

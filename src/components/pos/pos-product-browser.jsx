'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PackageSearch,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { PosProductCard } from '@/components/pos/pos-product-card';
import { useGetCategoriesQuery } from '@/store/api/categories-api';
import { useAddPosCartItemMutation, useGetPosProductsQuery } from '@/store/api/pos-api';
import { cn } from '@/lib/utils';

const LIMIT = 8;

const emptyFilters = { keyword: '', category: '', brand: '', minPrice: '', maxPrice: '' };

const fieldClass =
  'h-10 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

function Select({ className, children, ...props }) {
  return (
    <div className="relative">
      <select className={cn(fieldClass, 'appearance-none pr-8', className)} {...props}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="status" aria-label="Loading products">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex gap-3 rounded-xl border border-border bg-card p-3">
          <Skeleton className="size-16 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <div className="mt-3 flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-9 w-14 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">Loading products…</span>
    </div>
  );
}

export function PosProductBrowser() {
  const [form, setForm] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [pendingId, setPendingId] = useState('');
  const [actionError, setActionError] = useState('');

  const { data: categoriesData } = useGetCategoriesQuery();
  const { data, isLoading, isFetching, isError, refetch } = useGetPosProductsQuery({
    ...applied,
    page,
    limit: LIMIT,
  });
  const [addCartItem] = useAddPosCartItemMutation();

  const categories = categoriesData?.data ?? [];
  const products = data?.products ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;
  const hasFilters = Object.values(applied).some(Boolean);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function applyFilters(event) {
    event.preventDefault();
    setApplied(form);
    setPage(1);
  }

  function resetFilters() {
    setForm(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  }

  async function handleAdd(product) {
    setActionError('');
    setPendingId(product._id);

    try {
      await addCartItem({ productId: product._id, quantity: 1 }).unwrap();
    } catch (error) {
      setActionError(
        error?.data?.error ??
          error?.data?.message ??
          `Could not add ${product.name} to the cart. Try again.`,
      );
    } finally {
      setPendingId('');
    }
  }

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="rounded-xl border border-border bg-card p-3">
        <form onSubmit={applyFilters} className="flex flex-col gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={form.keyword}
              onChange={(event) => setField('keyword', event.target.value)}
              placeholder="Search name, brand or description…"
              aria-label="Search products"
              className="h-10 pl-8"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Select
              value={form.category}
              onChange={(event) => setField('category', event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </Select>

            <Input
              value={form.brand}
              onChange={(event) => setField('brand', event.target.value)}
              placeholder="Brand"
              aria-label="Filter by brand"
              className="h-10"
            />

            <Input
              type="number"
              inputMode="numeric"
              min="0"
              value={form.minPrice}
              onChange={(event) => setField('minPrice', event.target.value)}
              placeholder="Min price"
              aria-label="Minimum price"
              className="h-10"
            />

            <Input
              type="number"
              inputMode="numeric"
              min="0"
              value={form.maxPrice}
              onChange={(event) => setField('maxPrice', event.target.value)}
              placeholder="Max price"
              aria-label="Maximum price"
              className="h-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" className="h-10 flex-1">
              Apply filters
            </Button>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                className="h-10"
                onClick={resetFilters}
                disabled={isFetching}
              >
                Reset
              </Button>
            )}
          </div>
        </form>
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {actionError}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Product browser</h2>
        <p className="text-xs text-muted-foreground">
          {total} {total === 1 ? 'product' : 'products'}
        </p>
      </div>

      {isLoading ? (
        <GridSkeleton />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-4 py-12 text-center">
          <p className="text-sm font-medium text-foreground">Could not load products</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Something went wrong while fetching your products. Try again.
          </p>
          <Button variant="outline" size="lg" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-4 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <PackageSearch className="size-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-foreground">No products match these filters</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Try a different keyword, category or price range.
          </p>
          {hasFilters && (
            <Button variant="outline" size="lg" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div
            className={cn(
              'grid gap-3 sm:grid-cols-2',
              isFetching && 'opacity-60 transition-opacity',
            )}
            aria-busy={isFetching}
          >
            {products.map((product) => (
              <PosProductCard
                key={product._id}
                product={product}
                adding={pendingId === product._id}
                onAdd={handleAdd}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              className="h-9 px-3 text-sm"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1 || isFetching}
              aria-label="Previous page"
            >
              <ChevronLeft aria-hidden="true" />
              Prev
            </Button>

            <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
              {isFetching && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              Page <span className="font-semibold text-foreground">{page}</span> of {totalPages}
            </span>

            <Button
              variant="outline"
              className="h-9 px-3 text-sm"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages || isFetching}
              aria-label="Next page"
            >
              Next
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

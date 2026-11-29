'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageOff, Loader2, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { cartUnits, clampQuantity, formatMoney } from '@/components/pos/pos-display';
import {
  useClearPosCartMutation,
  useGetPosCartQuery,
  useRemovePosCartItemMutation,
  useUpdatePosCartItemMutation,
} from '@/store/api/pos-api';

function CartLine({ item, onQuantity, onLimited, onRemove, busy }) {
  // The line is keyed by its server quantity, so the field re-seeds itself when
  // the cart changes without needing an effect.
  const [draft, setDraft] = useState(String(item.quantity));
  const stock = item.product.stock;

  function commitDraft() {
    const typed = Number(draft);
    const next = clampQuantity(draft, stock);
    setDraft(String(next));
    if (Number.isFinite(typed) && typed > stock) onLimited(item);
    if (next !== item.quantity) onQuantity(item, next);
  }

  function step(delta) {
    if (delta > 0 && item.quantity >= stock) {
      onLimited(item);
      return;
    }

    const next = clampQuantity(item.quantity + delta, stock);
    if (next !== item.quantity) onQuantity(item, next);
  }

  return (
    <li className="flex gap-2.5 py-3">
      <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground">
        {item.product.image ? (
          <Image
            src={item.product.image}
            alt={item.product.name}
            fill
            sizes="44px"
            className="object-cover"
          />
        ) : (
          <ImageOff className="size-4" aria-hidden="true" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground" title={item.product.name}>
              {item.product.name}
            </p>
            <p className="text-xs text-muted-foreground">{formatMoney(item.price)} each</p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item)}
            disabled={busy}
            aria-label={`Remove ${item.product.name} from cart`}
            className="-mt-1 rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center rounded-lg border border-border">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={item.quantity <= 1 || busy}
              aria-label="Decrease quantity"
              className="grid size-9 place-items-center text-foreground transition-colors hover:text-primary disabled:opacity-40"
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </button>

            <input
              type="number"
              inputMode="numeric"
              min="1"
              max={stock}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitDraft}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  event.currentTarget.blur();
                }
              }}
              aria-label={`Quantity for ${item.product.name}`}
              className="h-9 w-10 border-0 bg-transparent text-center text-sm font-medium text-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <button
              type="button"
              onClick={() => step(1)}
              disabled={item.quantity >= stock || busy}
              aria-label="Increase quantity"
              className="grid size-9 place-items-center text-foreground transition-colors hover:text-primary disabled:opacity-40"
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <span className="text-sm font-semibold whitespace-nowrap text-foreground">
            {formatMoney(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </li>
  );
}

export function PosCart({ onCheckout, className, showHeading = true }) {
  const { data, isLoading, isError, refetch, isFetching } = useGetPosCartQuery();
  const [updateItem] = useUpdatePosCartItemMutation();
  const [removeItem] = useRemovePosCartItemMutation();
  const [clearCart, { isLoading: isClearing }] = useClearPosCartMutation();

  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const units = cartUnits(items);

  async function changeQuantity(item, quantity) {
    setError('');
    try {
      await updateItem({ productId: item.product._id, quantity }).unwrap();
    } catch (err) {
      setError(
        err?.data?.error ?? err?.data?.message ?? 'Could not update that quantity. Try again.',
      );
    }
  }

  async function removeLine(item) {
    setError('');
    try {
      await removeItem(item.product._id).unwrap();
    } catch (err) {
      setError(err?.data?.error ?? err?.data?.message ?? 'Could not remove that item. Try again.');
    }
  }

  async function handleClear() {
    setError('');
    try {
      await clearCart().unwrap();
      setConfirmClear(false);
    } catch (err) {
      setError(err?.data?.error ?? err?.data?.message ?? 'Could not clear the cart. Try again.');
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border border-border bg-card',
        showHeading ? 'p-4' : 'p-0',
        className,
      )}
    >
      {showHeading && (
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">Current sale</h2>
          <p className="text-xs text-muted-foreground">
            {units} {units === 1 ? 'item' : 'items'}
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-3 py-4" role="status" aria-label="Loading cart">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex gap-2.5">
              <Skeleton className="size-11 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="mt-2 h-9 w-32 rounded-lg" />
              </div>
            </div>
          ))}
          <span className="sr-only">Loading cart…</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <p className="text-sm font-medium text-foreground">Could not load the cart</p>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <ShoppingCart className="size-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-foreground">Cart is empty</p>
          <p className="max-w-[15rem] text-xs text-muted-foreground">
            Pick products from the browser to start a sale.
          </p>
        </div>
      ) : (
        <>
          {showHeading ? null : (
            <div className="flex items-baseline justify-between gap-2 pb-1">
              <p className="text-xs text-muted-foreground">
                {units} {units === 1 ? 'item' : 'items'}
              </p>
              {isFetching && (
                <Loader2
                  className="size-3.5 animate-spin text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </div>
          )}

          <ul className="divide-y divide-border">
            {items.map((item) => (
              <CartLine
                key={`${item.product._id}:${item.quantity}`}
                item={item}
                onQuantity={changeQuantity}
                onLimited={(line) =>
                  setError(`Only ${line.product.stock} of ${line.product.name} left in stock.`)
                }
                onRemove={removeLine}
                busy={isClearing}
              />
            ))}
          </ul>

          <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="text-lg font-semibold text-foreground">{formatMoney(total)}</span>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}

          <Button
            type="button"
            size="lg"
            className="mt-3 h-11 w-full rounded-xl text-sm font-semibold"
            onClick={onCheckout}
            disabled={items.length === 0}
          >
            Proceed to Checkout
          </Button>

          {confirmClear ? (
            <div className="mt-2 flex items-center gap-2">
              <p className="flex-1 text-xs text-muted-foreground">Clear all items?</p>
              <Button
                type="button"
                variant="outline"
                className="h-8"
                onClick={() => setConfirmClear(false)}
                disabled={isClearing}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="h-8"
                onClick={handleClear}
                disabled={isClearing}
              >
                {isClearing ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
                Clear
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="mt-2 h-9 w-full text-xs text-muted-foreground hover:text-destructive"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Clear cart
            </Button>
          )}
        </>
      )}
    </div>
  );
}

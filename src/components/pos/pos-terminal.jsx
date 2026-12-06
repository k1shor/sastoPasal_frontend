'use client';

import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { PosProductBrowser } from '@/components/pos/pos-product-browser';
import { PosCart } from '@/components/pos/pos-cart';
import { PosCheckoutSheet } from '@/components/pos/pos-checkout-sheet';
import { cartUnits, formatMoney } from '@/components/pos/pos-display';
import { useClearPosCartMutation, useGetPosCartQuery } from '@/store/api/pos-api';

export function PosTerminal() {
  const { data: cart } = useGetPosCartQuery();
  const [clearPosCart] = useClearPosCartMutation();
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const items = cart?.items ?? [];
  const total = cart?.total ?? 0;
  const units = cartUnits(items);

  // Closing the checkout returns the till to an empty sale. The cart lives on
  // the server, so it is cleared there rather than in local state only.
  async function handleNewSale() {
    setCheckoutOpen(false);
    try {
      await clearPosCart().unwrap();
    } catch {
      // A failed clear leaves the cart visible; the cashier can retry.
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold text-foreground md:text-xl">POS Terminal</h1>
        <p className="text-sm text-muted-foreground">
          Search or scan your products, build the sale and take payment at the counter.
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <PosProductBrowser />

        <aside className="hidden lg:sticky lg:top-20 lg:block">
          <PosCart onCheckout={() => setCheckoutOpen(true)} />
        </aside>
      </div>

      {/* Mobile: the cart lives in a bottom sheet behind a summary bar. */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="fixed inset-x-3 bottom-20 z-40 flex h-14 items-center justify-between gap-3 rounded-xl bg-primary px-4 text-primary-foreground shadow-lg lg:hidden"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ShoppingCart className="size-4" aria-hidden="true" />
          Cart ({units})
        </span>
        <span className="text-sm font-semibold">{formatMoney(total)}</span>
      </button>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent side="bottom" className="max-h-[85svh] overflow-y-auto p-0">
          <SheetHeader className="border-b border-border pr-12">
            <SheetTitle>Current sale</SheetTitle>
            <SheetDescription>
              {units} {units === 1 ? 'item' : 'items'} · {formatMoney(total)}
            </SheetDescription>
          </SheetHeader>
          <div className="p-0">
            <PosCart
              showHeading={false}
              onCheckout={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="rounded-none border-0"
            />
          </div>
        </SheetContent>
      </Sheet>

      <PosCheckoutSheet
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        items={items}
        total={total}
        onNewSale={handleNewSale}
      />
    </div>
  );
}

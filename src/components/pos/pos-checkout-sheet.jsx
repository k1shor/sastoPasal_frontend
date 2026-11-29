'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, ReceiptText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Field, FormError } from '@/components/shared/form-primitives';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/components/pos/pos-display';
import { submitPosOrder } from '@/store/api/pos-api';

// Payment provider is undecided. Only cash is collected today; the other two
// are visible placeholders and must not be wired to a gateway yet.
const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash', available: true },
  { value: 'khalti', label: 'Khalti', available: false },
  { value: 'esewa', label: 'eSewa', available: false },
];

const PHONE_PATTERN = /^[0-9+\s-]{7,15}$/;

const fieldClass = 'h-10 rounded-lg px-3 text-sm';

function DemoNotice() {
  return (
    <p className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning-foreground dark:text-warning">
      Demo checkout — backend not connected yet.
    </p>
  );
}

function CheckoutItems({ items }) {
  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-card px-3">
      {items.map((item) => (
        <li
          key={item.product._id}
          className="flex items-start justify-between gap-3 py-2.5 text-xs"
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{item.product.name}</p>
            <p className="text-muted-foreground">
              {item.quantity} × {formatMoney(item.price)}
            </p>
          </div>
          <span className="font-semibold whitespace-nowrap text-foreground">
            {formatMoney(item.price * item.quantity)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PosCheckoutSheet({ open, onOpenChange, items, total, onNewSale }) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [phoneError, setPhoneError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  // Every fresh checkout starts blank; the previous receipt is dropped. Reset
  // when the drawer closes so reopening always starts a new sale.
  function resetCheckout() {
    setCustomerName('');
    setCustomerPhone('');
    setNote('');
    setPaymentMethod('cash');
    setPhoneError('');
    setFormError('');
    setReceipt(null);
  }

  function handleOpenChange(next) {
    if (!next) resetCheckout();
    onOpenChange(next);
  }

  async function handleNewSale() {
    await onNewSale();
    resetCheckout();
  }

  const methodLabel =
    PAYMENT_METHODS.find((method) => method.value === paymentMethod)?.label ?? 'Cash';

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (customerPhone.trim() && !PHONE_PATTERN.test(customerPhone.trim())) {
      setPhoneError('Enter a valid phone number.');
      return;
    }

    setPhoneError('');
    setSubmitting(true);

    try {
      // The only checkout integration point — see submitPosOrder in pos-api.js.
      const result = await submitPosOrder({
        items: items.map((item) => ({
          productId: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.price,
        })),
        total,
        paymentMethod,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        note: note.trim(),
      });

      setReceipt(result);
    } catch (error) {
      setFormError(
        error?.data?.error ?? error?.data?.message ?? 'Could not complete this sale. Try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full sm:data-[side=right]:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>{receipt ? 'Sale receipt' : 'Checkout'}</SheetTitle>
          <SheetDescription>
            {receipt
              ? 'This receipt was generated locally for the demo checkout.'
              : 'Review the sale, add a walk-in customer, then complete it.'}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4">
          {receipt ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-5 text-center">
                <CheckCircle2 className="size-7 text-success" aria-hidden="true" />
                <p className="text-sm font-semibold text-foreground">Sale completed (demo)</p>
                <p className="text-xs text-muted-foreground">
                  Receipt{' '}
                  <span className="font-semibold text-foreground">{receipt.orderNumber}</span>
                </p>
              </div>

              <dl className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="font-medium text-foreground">
                    {new Date(receipt.createdAt).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Payment</dt>
                  <dd className="font-medium text-foreground">{methodLabel}</dd>
                </div>
                {receipt.customerName && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Customer</dt>
                    <dd className="text-right font-medium text-foreground">
                      {receipt.customerName}
                      {receipt.customerPhone ? ` · ${receipt.customerPhone}` : ''}
                    </dd>
                  </div>
                )}
                {receipt.note && (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-muted-foreground">Note</dt>
                    <dd className="font-medium text-foreground">{receipt.note}</dd>
                  </div>
                )}
              </dl>

              <CheckoutItems items={items} />

              <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-lg font-semibold text-foreground">
                  {formatMoney(receipt.total)}
                </span>
              </div>

              <DemoNotice />

              <Button
                type="button"
                size="lg"
                className="h-11 w-full rounded-xl text-sm font-semibold"
                onClick={handleNewSale}
              >
                <ReceiptText className="size-4" aria-hidden="true" />
                New Sale
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Order summary
                </h3>

                <CheckoutItems items={items} />

                <div className="flex items-center justify-between px-1">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="text-lg font-semibold text-foreground">
                    {formatMoney(total)}
                  </span>
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Walk-in customer (optional)
                </h3>

                <Field label="Customer name" htmlFor="pos-customer-name">
                  <Input
                    id="pos-customer-name"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="e.g. Sita Sharma"
                    className={fieldClass}
                    maxLength={80}
                  />
                </Field>

                <Field label="Phone" htmlFor="pos-customer-phone" error={phoneError}>
                  <Input
                    id="pos-customer-phone"
                    value={customerPhone}
                    onChange={(event) => {
                      setCustomerPhone(event.target.value);
                      if (phoneError) setPhoneError('');
                    }}
                    placeholder="98XXXXXXXX"
                    inputMode="tel"
                    aria-invalid={Boolean(phoneError)}
                    className={fieldClass}
                    maxLength={20}
                  />
                </Field>

                <Field label="Note" htmlFor="pos-note">
                  <textarea
                    id="pos-note"
                    rows={2}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Anything to remember about this sale…"
                    maxLength={200}
                    className="min-h-16 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                  />
                </Field>
              </section>

              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Payment method
                </h3>

                <div className="flex flex-col gap-2">
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method.value;

                    return (
                      <button
                        key={method.value}
                        type="button"
                        aria-pressed={active}
                        disabled={!method.available}
                        onClick={() => setPaymentMethod(method.value)}
                        className={cn(
                          'flex h-11 items-center justify-between gap-2 rounded-lg border px-3 text-sm transition-colors',
                          active
                            ? 'border-primary bg-primary/5 text-foreground'
                            : 'border-border bg-background text-foreground hover:bg-muted',
                          !method.available && 'cursor-not-allowed text-muted-foreground',
                        )}
                      >
                        <span className="font-medium">{method.label}</span>
                        {method.available ? (
                          active ? (
                            <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                          ) : null
                        ) : (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                            Coming soon
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {formError && <FormError>{formError}</FormError>}

              <DemoNotice />

              <Button
                type="submit"
                size="lg"
                className="h-11 w-full rounded-xl text-sm font-semibold"
                disabled={submitting || items.length === 0}
              >
                {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {submitting ? 'Completing sale…' : 'Complete Sale'}
              </Button>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

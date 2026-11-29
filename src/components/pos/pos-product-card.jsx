import Image from 'next/image';
import { ImageOff, Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/components/pos/pos-display';

const LOW_STOCK_THRESHOLD = 10;

function stockMeta(product) {
  if (!product.isAvailable) {
    return { label: 'Unavailable', className: 'bg-destructive/10 text-destructive' };
  }
  if (product.stock === 0) {
    return { label: 'Out of stock', className: 'bg-destructive/10 text-destructive' };
  }
  if (product.stock <= LOW_STOCK_THRESHOLD) {
    return { label: `Low · ${product.stock}`, className: 'bg-warning/15 text-warning-foreground' };
  }
  return { label: `Stock: ${product.stock}`, className: 'bg-success/10 text-success' };
}

export function PosProductCard({ product, adding, onAdd }) {
  const src = product.image || product.images?.[0] || '';
  const stock = stockMeta(product);
  const blocked = !product.isAvailable || product.stock === 0;

  return (
    <article className="flex gap-3 rounded-xl border border-border bg-card p-3">
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground">
        {src ? (
          <Image
            src={src}
            alt={product.name}
            fill
            sizes="64px"
            className={cn('object-cover', blocked && 'opacity-60 grayscale')}
          />
        ) : (
          <ImageOff className="size-5" aria-hidden="true" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {product.brand && (
          <p className="truncate text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {product.brand}
          </p>
        )}

        <h3 className="line-clamp-2 text-sm leading-snug font-medium text-foreground">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {product.category?.name && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
              {product.category.name}
            </span>
          )}
          <span
            className={cn(
              'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
              stock.className,
            )}
          >
            {stock.label}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-sm font-semibold whitespace-nowrap text-foreground">
            {formatMoney(product.price)}
          </span>

          <Button
            type="button"
            size="sm"
            className="h-9 px-3"
            disabled={blocked || adding}
            onClick={() => onAdd(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            {adding ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            {product.isAvailable ? (product.stock === 0 ? 'Out' : 'Add') : 'Unavailable'}
          </Button>
        </div>
      </div>
    </article>
  );
}

import { cn } from '@/lib/utils';

const SIZE_STYLES = {
  sm: { box: 'size-8 rounded-[10px]', glyph: 'size-[19px]' },
  md: { box: 'size-10 rounded-xl', glyph: 'size-[23px]' },
};

export function Logo({ size = 'md', showName = false, className, nameClassName }) {
  const styles = SIZE_STYLES[size] ?? SIZE_STYLES.md;

  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <span
        className={cn(
          'grid shrink-0 place-items-center bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/30',
          styles.box,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={styles.glyph}
          aria-hidden="true"
          focusable="false"
        >
          {/* Solid bag silhouette — reads clearly at 19px, unlike a thin outline */}
          <path
            d="M5.65 9h12.7l-1.05 9.8a2.4 2.4 0 0 1-2.38 2.1H9.08a2.4 2.4 0 0 1-2.38-2.1L5.65 9Z"
            fill="currentColor"
          />

          {/* Wide, shallow handle so the mark reads as a bag, not a padlock */}
          <path
            d="M8.5 9.1V8.2q3.5-2.9 7 0v.9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {showName && (
        <span
          className={cn(
            'truncate text-[15px] font-semibold leading-none tracking-tight text-foreground',
            nameClassName,
          )}
        >
          Sasto
          <span className="text-primary">Pasal</span>
        </span>
      )}
    </span>
  );
}

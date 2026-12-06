import { SalesTable } from '@/components/sales/sales-table';

export const metadata = {
  title: 'Sales — SastoPasal',
  description: 'Revenue and completed sales from delivered orders.',
};

export default function SalesPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold text-foreground md:text-xl">Sales</h1>
        <p className="text-sm text-muted-foreground">
          Completed orders and the revenue they brought in.
        </p>
      </div>

      <SalesTable />
    </div>
  );
}

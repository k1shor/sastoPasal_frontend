function money(value) {
  return `Rs. ${(Number(value) || 0).toLocaleString('en-IN')}`;
}

export function SalesSummary({ sales }) {
  const revenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const units = sales.reduce(
    (sum, sale) => sum + sale.items.reduce((count, item) => count + item.quantity, 0),
    0,
  );

  const cards = [
    { label: 'Revenue', value: money(revenue), hint: 'Across completed sales' },
    { label: 'Completed sales', value: sales.length, hint: 'Delivered orders' },
    { label: 'Units sold', value: units, hint: 'All items combined' },
    {
      label: 'Average sale',
      value: money(sales.length ? Math.round(revenue / sales.length) : 0),
      hint: 'Per completed sale',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{card.label}</p>
          <p className="mt-1 text-lg font-semibold text-foreground">{card.value}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{card.hint}</p>
        </div>
      ))}
    </div>
  );
}

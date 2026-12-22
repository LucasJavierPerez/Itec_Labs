import type { ReactNode } from "react";

export type StatItem = { label: string; value: ReactNode; note?: ReactNode };

/** Supporting figures: no boxes, so they stay behind the main result. */
export function StatRow({ items, className = "" }: { items: StatItem[]; className?: string }) {
  return (
    <dl
      className={`grid gap-x-8 gap-y-5 ${items.length === 3 ? "sm:grid-cols-3" : "grid-cols-2"} ${className}`}
    >
      {items.map((item) => (
        <div key={item.label} className="border-t-2 border-data/30 pt-3">
          <dt className="text-sm text-muted-foreground">{item.label}</dt>
          <dd className="mt-0.5 font-display text-2xl font-medium">{item.value}</dd>
          {item.note && <dd className="mt-0.5 text-sm text-muted-foreground">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

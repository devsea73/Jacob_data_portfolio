import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The site's one layout: names in a column, what they stand for in the next. */
export function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn('divide-y', className)}>{children}</dl>;
}

export function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-x-8 gap-y-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[11.5rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)]">
      <dt className="font-semibold">{label}</dt>
      <dd className="max-w-[70ch] text-pretty text-muted-foreground">{children}</dd>
    </div>
  );
}

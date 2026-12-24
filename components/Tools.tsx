import { logo } from '@/lib/icons';
import { cn } from '@/lib/utils';

/** Names in a row, each with its logo if it has one. */
export default function Tools({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-6 gap-y-2', className)}>
      {items.map((name) => {
        const mark = logo(name);
        return (
          <li key={name} className="inline-flex items-center gap-2">
            {mark && <svg className={cn('size-[1.1em] shrink-0 fill-current', mark.fine && 'stroke-current stroke-[0.6]')} viewBox={mark.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark.body }} />}
            {name}
          </li>
        );
      })}
    </ul>
  );
}

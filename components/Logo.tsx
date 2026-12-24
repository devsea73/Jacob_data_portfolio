import type { ReactNode } from 'react';
import { logo } from '@/lib/icons';
import { cn } from '@/lib/utils';

/** The logos of the skills that have one, by name, for the lists that show them. */
export const logos = (names: string[]): Record<string, ReactNode> =>
  Object.fromEntries(
    names.flatMap((name) => {
      const mark = logo(name);
      if (!mark) return [];
      return [
        [
          name,
          <svg key={name} className={cn('size-[1.1em] shrink-0 fill-current', mark.fine && 'stroke-current stroke-[0.6]')} viewBox={mark.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark.body }} />,
        ],
      ];
    }),
  );

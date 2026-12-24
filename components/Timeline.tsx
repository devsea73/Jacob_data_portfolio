import { roles } from '@/lib/content';
import { closes, named, opens, period } from '@/lib/dates';
import { cn } from '@/lib/utils';

/** Each role's colour, here and in the experience list. */
export const tone = (role: { kind: string; to?: string }) =>
  role.kind === 'education' ? 'bg-school text-white' : role.to ? 'bg-before text-on-now' : 'bg-now text-on-now';

/** The career to scale, oldest first: a year is as wide as any other, and a tick marks each new year.
    Every part leads to its entry below. */
export default function Timeline() {
  const line = [...roles].reverse();
  const first = opens(line[0].from);
  const today = closes();
  const at = (year: number) => ((year - first) / (today - first)) * 100;
  const years = Array.from({ length: Math.floor(today) - Math.floor(first) }, (_, i) => Math.floor(first) + i + 1);

  return (
    <nav aria-label="Career timeline" className="draw">
      <ol className="relative h-16 sm:h-[4.5rem]">
        {line.map((role, i) => {
          const from = at(opens(role.from));
          const next = line[i + 1];
          const to = at(Math.min(closes(role.to), next ? opens(next.from) : today));
          return (
            <li key={role.id} className="absolute inset-y-0" style={{ left: from + '%', width: to - from + '%' }}>
              <a
                href={'#' + role.id}
                className={cn(
                  'mr-1 flex h-full flex-col justify-center overflow-hidden rounded-sm px-1 leading-tight transition-[filter] print-color-adjust-exact hover:brightness-110 min-[20rem]:px-2 min-[22.5rem]:px-2.5 sm:px-4',
                  tone(role),
                  !role.to && 'mr-0',
                )}
              >
                <strong className="text-xs font-semibold min-[22.5rem]:text-sm sm:text-base">{role.org}</strong>
                <span className="hidden text-[0.9375rem] md:block">{role.title}</span>
                <span className="sr-only">, {period(role)}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="relative mt-2 h-9 text-xs text-field-muted min-[20rem]:text-sm">
        {years.map((year) => (
          <span key={year} className="absolute top-0 h-1.5 w-px bg-field-line" style={{ left: at(year) + '%' }} />
        ))}
        {line.map((role) => (
          <span key={role.id} className="absolute top-3 whitespace-nowrap" style={{ left: at(opens(role.from)) + '%' }}>
            {named(role.from)}
          </span>
        ))}
        <span className="absolute top-3 right-0">Today</span>
      </div>
    </nav>
  );
}

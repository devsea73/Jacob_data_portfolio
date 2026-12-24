'use client';

import { useState, type ReactNode } from 'react';
import type { Role as Data } from '@/lib/content';
import { period } from '@/lib/dates';
import { names } from '@/lib/evidence';
import { tone } from '@/lib/tone';
import { cn, list } from '@/lib/utils';
import Marked from './Marked';
import { Row, Rows } from './Rows';

/** One role: where and when in the first column, what was done in the others. Picking a tool marks it in
    the lines beside it. */
export default function Role({ role, logos }: { role: Data; logos: Record<string, ReactNode> }) {
  const [tool, setTool] = useState<string>();
  const under = tool ? role.highlights.filter((h) => names(h.lead, tool) || names(h.text, tool)).map((h) => h.lead) : [];

  return (
    <article id={role.id} aria-labelledby={role.id + '-title'} className="grid gap-x-8 gap-y-6 pt-12 lg:grid-cols-12 lg:pt-16 low:pt-8">
      <header className="lg:col-span-4">
        <div className="lg:sticky lg:top-24 low:static">
          <div aria-hidden="true" className={cn('mb-4 h-1.5 w-12 rounded-[2px] print-color-adjust-exact', tone(role))} />
          <h3 id={role.id + '-title'} className="display text-2xl sm:text-[1.75rem]">
            {role.org}
          </h3>
          <p className="mt-2 text-lg font-semibold">{role.title}</p>
          <p className="text-muted-foreground">
            {period(role)}
            {role.city && <>, {role.city}</>}
          </p>
          {role.tools && (
            <>
              <ul className="mt-6 flex max-w-md flex-wrap gap-2">
                {role.tools.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-sm bg-accent px-3 text-[0.9375rem] transition-colors noscript:pointer-events-none hover:bg-input aria-pressed:bg-now aria-pressed:text-on-now"
                      aria-pressed={tool === name}
                      onClick={() => setTool(tool === name ? undefined : name)}
                    >
                      {logos[name]}
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
              <p role="status" className="mt-3 max-w-md text-[0.9375rem] text-muted-foreground noscript:hidden print:hidden">
                {tool ? `${tool} is marked under ${list(under)}.` : 'Pick a tool to see where it was used.'}
              </p>
            </>
          )}
        </div>
      </header>
      <div className="lg:col-span-8">
        {role.highlights.length > 0 ? (
          <>
            <p className="max-w-[44ch] text-xl leading-snug text-pretty sm:text-2xl sm:leading-snug">{role.summary}</p>
            <Rows className="mt-8">
              {role.highlights.map((h) => (
                <Row key={h.lead} label={<Marked text={h.lead} skill={tool} />}>
                  <Marked text={h.text} skill={tool} />
                </Row>
              ))}
            </Rows>
          </>
        ) : (
          <Rows className="lg:pt-[1.375rem]">
            <Row label={role.kind === 'work' ? 'Focus' : 'Degree'}>{role.summary}</Row>
          </Rows>
        )}
      </div>
    </article>
  );
}

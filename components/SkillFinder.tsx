'use client';

import { CheckIcon } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { check, SAMPLE } from '@/lib/ad';
import { profile, skills } from '@/lib/content';
import { lines } from '@/lib/evidence';
import { cn, list } from '@/lib/utils';
import Marked from './Marked';
import { Row, Rows } from './Rows';

const link = 'cursor-pointer underline decoration-input decoration-2 underline-offset-[0.3em] transition-colors hover:decoration-now';
const [first] = profile.name.split(' ');
/** The skills that a line of work names. */
const USED = new Set(skills.flatMap((g) => g.items).filter((skill) => lines(skill).length));

/** The whole toolkit. A skill opens the lines of work it comes from, and a pasted job ad is checked
    against all of them. */
export default function SkillFinder({ logos }: { logos: Record<string, ReactNode> }) {
  const [open, setOpen] = useState<{ group: string; skill: string }>();
  const [ad, setAd] = useState('');
  const { has, asks } = useMemo(() => check(ad), [ad]);
  const wanted = new Set(has);
  const known = has.length + asks.length;

  return (
    <div className="wrap grid gap-x-8 gap-y-10 py-16 lg:grid-cols-12 lg:py-24">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-24 low:static">
          <h2 id="skills-title" className="display text-4xl sm:text-5xl">
            Skills
          </h2>
          <p className="mt-4 max-w-[44ch] text-pretty text-muted-foreground noscript:hidden print:hidden">Pick a filled one to see where {first} used it.</p>
          <div className="mt-8 max-w-xl noscript:hidden print:hidden">
            <label htmlFor="ad" className="font-semibold">
              Hiring? Check your job ad
            </label>
            <textarea
              id="ad"
              rows={5}
              className="mt-2 block w-full resize-y rounded-md border border-input bg-background px-4 py-3 text-base leading-relaxed placeholder:text-muted-foreground"
              placeholder="Paste the text of the ad here. It stays on this page."
              value={ad}
              onChange={(e) => setAd(e.target.value)}
            />
            <div className="mt-2 text-[0.9375rem]">
              {ad ? (
                <button type="button" className={cn(link, 'py-1.5')} onClick={() => setAd('')}>
                  Clear
                </button>
              ) : (
                <button type="button" className={cn(link, 'py-1.5')} onClick={() => setAd(SAMPLE)}>
                  Try it with a sample ad
                </button>
              )}
            </div>
            <div role="status" className="mt-3">
              {ad.trim() && known === 0 && <p className="text-muted-foreground">No skill that this check knows is named in the text.</p>}
              {known > 0 && (
                <>
                  <p>
                    <strong className="display mr-2 text-3xl">
                      {has.length} of {known}
                    </strong>{' '}
                    skills in this ad are on {first}’s résumé.
                  </p>
                  {asks.length > 0 && (
                    <p className="mt-2 text-muted-foreground">
                      Not on it: {list(asks)}.{' '}
                      <a className={link} href={`mailto:${profile.email}?subject=${encodeURIComponent('A question about ' + list(asks.slice(0, 6)))}`}>
                        Ask {first}
                      </a>
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Rows className="lg:col-span-8">
        {skills.map(({ group, items }) => {
          const shown = open?.group === group ? open.skill : undefined;
          return (
            <Row key={group} label={group}>
              <ul className="flex flex-wrap gap-2">
                {items.map((skill) => {
                  const used = USED.has(skill);
                  const look = cn(
                    'inline-flex min-h-9 items-center gap-2 rounded-sm px-3 py-1 text-foreground',
                    used ? 'bg-accent' : 'inset-ring inset-ring-border',
                    wanted.has(skill) && 'bg-before text-on-now inset-ring-0',
                  );
                  const name = (
                    <>
                      {wanted.has(skill) ? <CheckIcon className="size-[1.1em] shrink-0" /> : logos[skill]}
                      {skill}
                      {wanted.has(skill) && <span className="sr-only"> (in the ad)</span>}
                    </>
                  );
                  return (
                    <li key={skill}>
                      {used ? (
                        <button
                          type="button"
                          className={cn(look, 'cursor-pointer text-left transition-colors noscript:pointer-events-none hover:bg-input aria-expanded:bg-now aria-expanded:text-on-now', wanted.has(skill) && 'hover:bg-before')}
                          aria-expanded={shown === skill}
                          aria-controls={shown === skill ? 'skill-lines' : undefined}
                          onClick={() => setOpen(shown === skill ? undefined : { group, skill })}
                        >
                          {name}
                        </button>
                      ) : (
                        <span className={look}>{name}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {shown && (
                <div id="skill-lines" className="mt-3 grid animate-in gap-4 rounded-sm bg-muted p-4 fade-in slide-in-from-top-1 motion-reduce:animate-none sm:p-5">
                  {lines(shown).map(({ role, lead, text }) => (
                    <div key={role.id + lead}>
                      <p className="font-semibold text-foreground">
                        <a className={link} href={'#' + role.id}>
                          {role.org}
                        </a>
                        , {lead}
                      </p>
                      <p className="mt-1">
                        <Marked text={text} skill={shown} />
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Row>
          );
        })}
      </Rows>
    </div>
  );
}

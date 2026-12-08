'use client';

import { useRef, type KeyboardEvent } from 'react';
import { places, roles, type Role } from '@/lib/content';
import { Decode } from './Scramble';

/** Screen 2: the career, one role at a time. Picking a role turns the globe to its city. */
export default function Experience({ role, onRole }: { role: Role['id']; onRole: (id: Role['id']) => void }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = roles.find((r) => r.id === role)!;
  const where = places[current.place];

  // arrow keys move between the tabs, as a tab list should
  const onKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? roles.length - 1 : step ? (i + step + roles.length) % roles.length : -1;
    if (to < 0) return;
    e.preventDefault();
    onRole(roles[to].id);
    tabs.current[to]?.focus();
  };

  return (
    <section className="page page--experience" id="experience" data-page aria-labelledby="experience-title">
      <div className="page__inner">
        <div className="experience" data-earth-clip>
          <p className="hud reveal">
            <span className="hud__dot" aria-hidden="true" />
            <Decode text="9+ years · healthcare and SaaS" />
          </p>
          <h2 id="experience-title" className="title reveal">
            <Decode text="Experience" every={[11, 18]} />
          </h2>

          <div className="roles reveal" role="tablist" aria-label="Roles">
            {roles.map((r, i) => (
              <button
                key={r.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={'tab-' + r.id}
                aria-selected={r.id === role}
                aria-controls="role-panel"
                tabIndex={r.id === role ? 0 : -1}
                className="roles__tab"
                onClick={() => onRole(r.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className="roles__when">{r.when}</span>
                <strong>{r.org}</strong>
                <span className="roles__title">{r.title}</span>
              </button>
            ))}
          </div>

          {/* the panel is drawn afresh for each role, so it fades in (globals.css) */}
          <div className="reveal">
          <div className="role" id="role-panel" role="tabpanel" aria-labelledby={'tab-' + role} data-glass key={role}>
            <div className="role__head">
              <h3>
                <Decode text={current.title} duration={0.9} /> <span>· {current.org}</span>
              </h3>
              <p className="role__where">
                <Decode text={`${current.when} · ${where.sub}, ${where.name}`} duration={1} delay={0.1} />
              </p>
            </div>
            <p className="role__summary">{current.summary}</p>
            {current.highlights.length > 0 && (
              <ul className="role__grid">
                {current.highlights.map((h) => (
                  <li key={h.lead}>
                    <b>{h.lead}</b>
                    <p>{h.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

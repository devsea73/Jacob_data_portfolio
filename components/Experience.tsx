'use client';

import { useRef, type KeyboardEvent } from 'react';
import { places, roles, type Role } from '@/lib/content';
import { ArrowDown } from './Icons';

/** Screen 2: the career, one role at a time. Picking a role turns the globe to its city. */
export default function Experience({ role, onRole }: { role: Role['id']; onRole: (id: Role['id']) => void }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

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
        <div className="experience">
          <h2 id="experience-title" className="title reveal">
            Experience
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
                aria-controls={'panel-' + r.id}
                tabIndex={r.id === role ? 0 : -1}
                className="roles__tab"
                onClick={() => onRole(r.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <strong>{r.org}</strong>
                <span className="roles__title">{r.title}</span>
                <span className="roles__when">{r.when}</span>
              </button>
            ))}
          </div>

          {/* every role's panel is here, one of them shown (globals.css) */}
          <div className="panels reveal">
            {roles.map((r) => (
              <Panel key={r.id} role={r} on={r.id === role} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Panel({ role, on }: { role: Role; on: boolean }) {
  const highlights = role.highlights.filter((h) => h.key);
  return (
    <div className="role" id={'panel-' + role.id} role="tabpanel" aria-labelledby={'tab-' + role.id} data-on={on || undefined} data-glass>
      <h3>{role.title}</h3>
      {/* a job's pin is the company's headquarters, not where Jacob worked: only a school's city goes here */}
      <p className="role__where">{role.kind === 'work' ? role.org : `${role.org}, ${places[role.place].name}`}</p>
      <p className="role__summary">{role.summary}</p>
      {highlights.length > 0 && (
        <ul className="role__grid">
          {highlights.map((h) => (
            <li key={h.lead}>
              <h4>{h.lead}</h4>
              <p>{h.text}</p>
            </li>
          ))}
        </ul>
      )}
      {role.platform && (
        <a className="more" href="#platform">
          See how the platform fits together <ArrowDown size={16} />
        </a>
      )}
    </div>
  );
}

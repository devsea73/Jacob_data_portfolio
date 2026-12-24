'use client';

import { profile } from '@/lib/content';
import { LogoMark } from './Icons';

export const PAGES: { id: string; label: string; short?: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'experience', label: 'Experience' },
  { id: 'platform', label: 'Platform' },
  { id: 'contact', label: 'Skills & contact', short: 'Contact' }, // short: on a phone
];

/** The bar along the top: the name, the screens (the current one lit) and the résumé. */
export default function Header({ section }: { section: number }) {
  return (
    <header className="top">
      <a className="logo" href="#profile" aria-label={profile.name + ', back to top'}>
        <LogoMark className="logo__mark" />
        <span>{profile.name}</span>
      </a>
      <nav className="nav" aria-label="Sections" data-glass>
        {PAGES.map(({ id, label, short }, i) => (
          <a key={id} className="nav__link" href={'#' + id} aria-current={section === i ? 'true' : undefined}>
            {short ? (
              <>
                <span className="nav__long">{label}</span>
                <span className="nav__short">{short}</span>
              </>
            ) : (
              label
            )}
          </a>
        ))}
      </nav>
      <a className="top__resume" href="/resume">
        Résumé
      </a>
    </header>
  );
}

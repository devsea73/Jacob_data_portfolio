'use client';

import { profile } from '@/lib/content';
import { LogoMark } from './Icons';

export const PAGES = [
  { id: 'profile', label: 'Profile' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Skills & contact' },
] as const;

/** The bar along the top: the name and the three screens (the current one lit). */
export default function Header({ section }: { section: number }) {
  return (
    <header className="top">
      <a className="logo" href="#profile" aria-label={profile.name + ', back to top'}>
        <LogoMark className="logo__mark" />
        <span>{profile.name}</span>
      </a>
      <nav className="nav" aria-label="Sections" data-glass>
        {PAGES.map(({ id, label }, i) => (
          <a key={id} className="nav__link" href={'#' + id} aria-current={section === i ? 'true' : undefined}>
            <span className="nav__num">{String(i + 1).padStart(2, '0')}</span>
            <span className="nav__label">{label}</span>
          </a>
        ))}
      </nav>
    </header>
  );
}

'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { Role } from '@/lib/content';
import type { Glyphs } from '@/lib/icons';
import { initGlass, initReveals } from '@/lib/scenes';
import { initScroll } from '@/lib/scroll';
import Contact from './Contact';
import Experience from './Experience';
import Header, { PAGES } from './Header';
import Profile from './Profile';
import { Decode } from './Scramble';
import Scrollbar from './Scrollbar';

// The globe needs WebGL and reads `window` when it loads, so it renders only in the browser.
const Earth = dynamic(() => import('./Earth'), { ssr: false });

/** Three screens over one Earth. Scrolling pages from screen to screen (lib/scroll.ts); the
    screen crossing the middle of the window decides where the globe looks. */
export default function Portfolio({ glyphs }: { glyphs: Glyphs }) {
  const [section, setSection] = useState(0);
  const [role, setRole] = useState<Role['id']>('elevance');

  useEffect(() => {
    const stop = [initScroll(), initGlass(), initReveals()];
    return () => stop.forEach((f) => f());
  }, []);

  useEffect(() => {
    const ids: string[] = PAGES.map((p) => p.id);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSection(ids.indexOf(e.target.id))),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // page-wide styles follow the screen (globals.css: the pager steps aside for the footer)
  useEffect(() => {
    document.documentElement.dataset.screen = String(section);
  }, [section]);

  return (
    <>
      <Earth section={section} role={role} glyphs={glyphs} />
      <Header section={section} />
      <main>
        <Profile />
        <Experience role={role} onRole={setRole} />
        <Contact />
      </main>
      <p className="pager" aria-hidden="true">
        <b>{String(section + 1).padStart(2, '0')}</b> / 03{' '}
        <span>
          <Decode text={PAGES[section].label} duration={0.7} now />
        </span>
      </p>
      <Scrollbar />
    </>
  );
}

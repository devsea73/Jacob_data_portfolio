'use client';

import dynamic from 'next/dynamic';
import { catchError } from 'next/error';
import { useEffect, useState, type ReactNode } from 'react';
import { roles, type Role } from '@/lib/content';
import type { Glyphs } from '@/lib/icons';
import { initGlass } from '@/lib/scenes';
import { initScroll } from '@/lib/scroll';
import Contact from './Contact';
import Experience from './Experience';
import Header, { PAGES } from './Header';
import Profile from './Profile';
import Scrollbar from './Scrollbar';

// The globe needs WebGL and reads `window` when it loads, so it renders only in the browser.
const Earth = dynamic(() => import('./Earth'), { ssr: false });

/** Can this browser draw the globe at a decent speed? (Not without a graphics card's help: many
    office and virtual machines have none.) */
function canDraw() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

// And if it fails all the same, the page carries on with the still picture.
const Optional = catchError(() => null);

/** Four screens over one Earth. Scrolling pages from screen to screen (lib/scroll.ts); the screen
    crossing the middle of the window decides where the globe looks. */
export default function Portfolio({ glyphs, platform }: { glyphs: Glyphs; platform: ReactNode }) {
  const [section, setSection] = useState(0);
  const [role, setRole] = useState<Role['id']>(roles[0].id);
  const [globe, setGlobe] = useState(false);

  useEffect(() => {
    setGlobe(canDraw());
    const stop = [initScroll(), initGlass()];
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

  // page-wide styles follow the screen (globals.css)
  useEffect(() => {
    document.documentElement.dataset.screen = String(section);
  }, [section]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="earth" data-live={globe || undefined} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- its size is the globe's size */}
        <img className="earth__poster" src="/globe/poster.webp" alt="" width={900} height={900} fetchPriority="high" />
        {globe && (
          <Optional>
            <Earth section={Math.min(section, 2)} role={role} glyphs={glyphs} />
          </Optional>
        )}
      </div>
      <Header section={section} />
      <main id="main">
        <Profile />
        <Experience role={role} onRole={setRole} />
        {platform}
        <Contact />
      </main>
      <Scrollbar />
    </>
  );
}

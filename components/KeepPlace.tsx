'use client';

import { useEffect } from 'react';

/** Keeps the reader's place when the page changes shape: the browser zoomed, a phone turned, a window made
    wider. The place is noted as a share of the way from one mark (a section, a role, a row) to the next,
    because the text between them wraps differently in the new shape. */
export default function KeepPlace() {
  useEffect(() => {
    const root = document.documentElement;
    const shape = () => `${window.innerWidth} ${getComputedStyle(root).fontSize}`;
    const bar = () => parseFloat(getComputedStyle(root).scrollPaddingTop) || 0; // the header, pinned over the text
    const marks = () => {
      const tops = [...document.querySelectorAll('main :is(section, article, dl > div)')].map((el) => el.getBoundingClientRect().top + window.scrollY);
      return [...tops, root.scrollHeight];
    };
    let known = shape();
    let place: { mark: number; share: number } | undefined; // none at the top of the page
    let own = -1; // where this put the page: the scrolling it causes is not the reader's
    let timer = 0;

    const note = () => {
      const y = window.scrollY;
      if (shape() !== known || Math.abs(y - own) < 1) return;
      own = -1;
      const tops = marks();
      const end = tops.length - 1;
      if (y < 1) place = undefined;
      else if (y + window.innerHeight > tops[end] - 2) place = { mark: end, share: 0 };
      else {
        const mark = Math.max(0, tops.findLastIndex((top) => top <= y + bar() + 1));
        place = { mark, share: (y + bar() - tops[mark]) / (tops[mark + 1] - tops[mark] || 1) };
      }
    };
    const keep = () => {
      if (shape() === known || (window.visualViewport?.scale ?? 1) !== 1) return; // only the address bar moved, or a pinch
      known = shape();
      if (!place) return;
      const tops = marks();
      const from = tops[place.mark];
      const to = tops[place.mark + 1] ?? from;
      window.scrollTo({ top: from + place.share * (to - from) - bar(), behavior: 'instant' });
      own = window.scrollY;
    };

    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(note, 100);
    };

    note();
    window.addEventListener('scroll', settle, { passive: true });
    window.addEventListener('resize', keep);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', settle);
      window.removeEventListener('resize', keep);
    };
  }, []);
  return null;
}

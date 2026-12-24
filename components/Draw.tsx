'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Draws what it holds from left to right, once, when the reader gets to it (globals.css). Without a
    script, or for those who prefer less motion, it is simply there. */
export default function Draw({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    el.dataset.draw = 'wait';
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.draw = 'go';
        io.disconnect();
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.draw;
    };
  }, []);
  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}

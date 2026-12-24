'use client';

import { useEffect, useRef } from 'react';
import { clamp, onTick, pageScale } from '@/lib/motion';
import { stepPage } from '@/lib/scroll';

const MIN_THUMB = 48; // px, as designed

/** A thin glass scrollbar in place of the native one (mouse devices only).
    Drag the thumb to scroll; click the track to move a page. */
export default function Scrollbar() {
  const barRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current!;
    const thumb = thumbRef.current!;
    let drag: { y0: number; s0: number } | null = null;
    let last = '';
    let least = MIN_THUMB;
    const measure = () => (least = MIN_THUMB * pageScale());
    measure();
    window.addEventListener('resize', measure);

    const metrics = () => {
      const H = window.innerHeight;
      const total = document.documentElement.scrollHeight;
      const max = Math.max(0, total - H);
      const th = Math.max(least, (H * H) / Math.max(total, 1));
      return { H, max, th };
    };

    const off = onTick(() => {
      const { H, max, th } = metrics();
      const y = max ? (window.scrollY / max) * (H - th) : 0;
      const key = max ? th.toFixed(1) + ',' + y.toFixed(1) : 'none';
      if (key === last) return;
      last = key;
      bar.hidden = !max;
      thumb.style.height = th.toFixed(1) + 'px';
      thumb.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    });

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      thumb.setPointerCapture(e.pointerId);
      drag = { y0: e.clientY, s0: window.scrollY };
      bar.classList.add('is-dragging');
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const { H, max, th } = metrics();
      window.scrollTo(0, clamp(drag.s0 + ((e.clientY - drag.y0) * max) / Math.max(1, H - th), 0, max));
    };
    const up = () => {
      drag = null;
      bar.classList.remove('is-dragging');
    };
    const track = (e: PointerEvent) => {
      if (e.target !== bar || e.button !== 0) return;
      const r = thumb.getBoundingClientRect();
      stepPage(e.clientY < r.top ? -1 : 1);
    };

    thumb.addEventListener('pointerdown', down);
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('pointerup', up);
    thumb.addEventListener('pointercancel', up);
    bar.addEventListener('pointerdown', track);
    return () => {
      off();
      window.removeEventListener('resize', measure);
      thumb.removeEventListener('pointerdown', down);
      thumb.removeEventListener('pointermove', move);
      thumb.removeEventListener('pointerup', up);
      thumb.removeEventListener('pointercancel', up);
      bar.removeEventListener('pointerdown', track);
    };
  }, []);

  return (
    <div className="scrollbar" ref={barRef} aria-hidden="true">
      <div className="scrollbar__thumb" ref={thumbRef} />
    </div>
  );
}

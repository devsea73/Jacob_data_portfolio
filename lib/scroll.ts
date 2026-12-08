/* Scrolling, from Lenis (smooth wheel scrolling) and its Snap add-on (screen-by-screen paging):
   - a wheel gesture glides to the next stop in its direction: a screen, or a part of a tall one;
   - arrow keys, Page Up/Down, Space, Home and End step the same way;
   - links to #sections glide there;
   - GSAP's ScrollTrigger reads the same scroll position on the same clock.
   Touch keeps native scrolling, and with reduced motion the page scrolls plainly. */
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, easeInOutCubic, prefersReducedMotion } from './motion';

let lenis: Lenis | null = null;

const vh = () => window.innerHeight;
const maxY = () => Math.max(0, document.documentElement.scrollHeight - vh());
/** A glide takes 0.8 s, plus up to 0.5 s more for a full screen. */
const glide = (d: number) => 0.8 + 0.5 * Math.min(1, Math.abs(d) / vh());

/** Where the page may rest: the top of every [data-page] section, extra stops
    inside sections taller than the screen, and the very bottom. */
export function stops(): number[] {
  const H = vh();
  const max = maxY();
  const out = [0, max];
  document.querySelectorAll<HTMLElement>('[data-page]').forEach((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const extra = el.offsetHeight - H;
    out.push(Math.min(top, max));
    if (extra > 2) {
      const n = Math.ceil(extra / (H * 0.85));
      for (let i = 1; i <= n; i++) out.push(Math.min(top + (extra * i) / n, max));
    }
  });
  return [...new Set(out.map((v) => Math.round(v)))].sort((a, b) => a - b);
}

export function scrollToY(y: number, done?: () => void) {
  const to = clamp(Math.round(y), 0, maxY());
  if (!lenis) {
    window.scrollTo(0, to);
    done?.();
    return;
  }
  lenis.scrollTo(to, { duration: glide(to - lenis.scroll), easing: easeInOutCubic, lock: true, force: true, onComplete: () => done?.() });
}

export function scrollToElement(el: Element, align: 'start' | 'center' = 'start', done?: () => void) {
  const r = el.getBoundingClientRect();
  let y = r.top + window.scrollY;
  if (align === 'center') y -= Math.max(0, (vh() - r.height) / 2);
  scrollToY(y, done);
}

export function stepPage(dir: number) {
  const y = lenis ? lenis.targetScroll : window.scrollY;
  const s = stops();
  let target: number | undefined;
  if (dir > 0) target = s.find((v) => v > y + 2);
  else target = s.findLast((v) => v < y - 2);
  if (target !== undefined) scrollToY(target);
}

export function initScroll(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  if (prefersReducedMotion()) return () => {};

  const smooth = new Lenis({ autoRaf: false, anchors: { duration: 1.2, easing: easeInOutCubic, lock: true } });
  lenis = smooth;
  smooth.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => smooth.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // One wheel gesture, one stop. Short windows scroll freely.
  // (Snap only reaches stops within distanceThreshold; stops are at most a screen apart.)
  const snap = new Snap(smooth, { type: 'lock', duration: 1.1, easing: easeInOutCubic, debounce: 90, distanceThreshold: '200%' });
  let remove: (() => void)[] = [];
  const setStops = () => {
    remove.forEach((f) => f());
    remove = vh() >= 480 ? stops().map((v) => snap.add(v)) : [];
  };
  setStops();
  ScrollTrigger.addEventListener('refresh', setStops);
  const ro = new ResizeObserver(setStops);
  ro.observe(document.body);

  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return;
    let dir = 0;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) dir = 1;
    else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) dir = -1;
    else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      scrollToY(e.key === 'Home' ? 0 : maxY());
      return;
    }
    if (!dir || (e.key === ' ' && t?.closest('button, a, [role="button"], summary'))) return;
    e.preventDefault();
    stepPage(dir);
  };
  window.addEventListener('keydown', onKey);

  return () => {
    window.removeEventListener('keydown', onKey);
    ScrollTrigger.removeEventListener('refresh', setStops);
    ro.disconnect();
    snap.destroy();
    gsap.ticker.remove(tick);
    smooth.destroy();
    lenis = null;
  };
}

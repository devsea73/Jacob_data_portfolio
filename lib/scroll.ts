/* Scrolling, from Lenis (smooth wheel scrolling) and its Snap add-on (screen-by-screen paging).
   Where every screen fits the window, the page turns a screen at a time:
   - a wheel gesture glides to the next screen in its direction;
   - arrow keys, Page Up/Down, Space, Home and End step the same way.
   Where one is taller than the window, turning would skip what hangs over the edge, so the page
   scrolls freely instead, wheel and keys alike. Either way, links to #sections glide there.
   Touch keeps native scrolling, and with reduced motion the page scrolls plainly.
   However it scrolls, the page keeps its place when the window changes shape (keepPlace). */
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import { gsap } from 'gsap';
import { clamp, easeInOutCubic, prefersReducedMotion } from './motion';

let lenis: Lenis | null = null;

const vh = () => window.innerHeight;
const maxY = () => Math.max(0, document.documentElement.scrollHeight - vh());
/** A glide takes 0.8 s, plus up to 0.5 s more for a full screen. */
const glide = (d: number) => 0.8 + 0.5 * Math.min(1, Math.abs(d) / vh());

const pages = () => Array.from(document.querySelectorAll<HTMLElement>('[data-page]'));

/** Does every screen fit the window? */
const fits = () => vh() >= 480 && pages().every((el) => el.offsetHeight <= vh() + 2);

/** Where the page may rest: the top of every [data-page] section, extra stops
    inside sections taller than the screen, and the very bottom. */
export function stops(): number[] {
  const H = vh();
  const max = maxY();
  const out = [0, max];
  pages().forEach((el) => {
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

export function stepPage(dir: number) {
  const y = lenis ? lenis.targetScroll : window.scrollY;
  const s = stops();
  let target: number | undefined;
  if (dir > 0) target = s.find((v) => v > y + 2);
  else target = s.findLast((v) => v < y - 2);
  if (target !== undefined) scrollToY(target);
}

/** Turn a phone on its side, or resize a window, and every screen changes height: the same scroll
    position is then another part of the page. This returns to the part that was being read: the same
    share of the way down the same section. */
function keepPlace(): () => void {
  let place: { el: HTMLElement; top: number; height: number; share: number } | undefined;
  const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
  const note = () => {
    const el = pages().findLast((p) => p.getBoundingClientRect().top <= 1);
    place = el && { el, top: topOf(el), height: el.offsetHeight, share: -el.getBoundingClientRect().top / el.offsetHeight };
  };
  const restore = () => {
    if (!place) return;
    const { el, top, height, share } = place;
    // (a phone's address bar coming or going changes the window, but not the screens)
    if (Math.abs(topOf(el) - top) < 2 && Math.abs(el.offsetHeight - height) < 2) return;
    const go = () => {
      const y = clamp(Math.round(topOf(el) + share * el.offsetHeight), 0, maxY());
      if (!lenis) return window.scrollTo(0, y);
      lenis.resize(); // (it would notice the page's new height a little later, and stop short of y)
      lenis.scrollTo(y, { immediate: true, force: true });
    };
    go();
    requestAnimationFrame(go); // some browsers move the page themselves as the phone turns
  };
  note();
  window.addEventListener('scroll', note, { passive: true });
  window.addEventListener('resize', restore);
  return () => {
    window.removeEventListener('scroll', note);
    window.removeEventListener('resize', restore);
  };
}

export function initScroll(): () => void {
  const release = keepPlace();
  if (prefersReducedMotion()) return release;

  const smooth = new Lenis({ autoRaf: false, anchors: { duration: 1.2, easing: easeInOutCubic, lock: true } });
  lenis = smooth;
  const tick = (time: number) => smooth.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // One wheel gesture, one screen, where they all fit.
  // (Snap only reaches stops within distanceThreshold; stops are at most a screen apart.)
  const snap = new Snap(smooth, { type: 'lock', duration: 1.1, easing: easeInOutCubic, debounce: 90, distanceThreshold: '200%' });
  // Only the wheel turns pages: Snap would also act as a finger lifts, and take the page away from it. With
  // Ctrl held (or two fingers on a touchpad) the wheel is the browser's zoom, and the page stays.
  smooth.on('virtual-scroll', ({ event }) => (event.ctrlKey || event.type.startsWith('touch') ? snap.stop() : snap.start()));
  let remove: (() => void)[] = [];
  let paged = false;
  const setStops = () => {
    remove.forEach((f) => f());
    paged = fits();
    remove = paged ? stops().map((v) => snap.add(v)) : [];
  };
  setStops();
  const ro = new ResizeObserver(setStops);
  ro.observe(document.body);

  const onKey = (e: KeyboardEvent) => {
    if (!paged || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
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
    release();
    window.removeEventListener('keydown', onKey);
    ro.disconnect();
    snap.destroy();
    gsap.ticker.remove(tick);
    smooth.destroy();
    lenis = null;
  };
}

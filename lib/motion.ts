/* One animation clock and one pointer for the whole page.
   The pointer works like the reference site's: the mouse position becomes
   x/y in -1..1 across the window, and every layer eases toward it on its own
   rate. Touch does not drive it (only a real mouse does). */

export type Tick = (time: number, dt: number) => void;

export const pointer = {
  /** raw position, -1..1 across the window */
  x: 0,
  y: 0,
  /** eased position for parallax layers */
  sx: 0,
  sy: 0,
  /** raw position in pixels */
  px: 0,
  py: 0,
  /** eased position in pixels, for the glass light */
  ex: 0,
  ey: 0,
  /** is the mouse over the page, and its eased weight 0..1 */
  on: false,
  w: 0,
};

const subs = new Set<Tick>();
let raf = 0;
let last = 0;
let listening = false;

/** how fast layers follow the mouse (per second) */
const FOLLOW = 3.2;
/** how fast the glass light follows (the reference uses 5) */
const LIGHT = 5;

function listen() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      if (!pointer.on && pointer.w < 0.01) {
        pointer.ex = pointer.px;
        pointer.ey = pointer.py;
      }
      pointer.on = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.on = false;
    pointer.x = 0;
    pointer.y = 0;
  });
}

function loop(t: number) {
  const dt = last ? Math.min(0.1, (t - last) / 1000) : 1 / 60;
  last = t;
  const k = 1 - Math.exp(-FOLLOW * dt);
  pointer.sx += (pointer.x - pointer.sx) * k;
  pointer.sy += (pointer.y - pointer.sy) * k;
  const kl = 1 - Math.exp(-LIGHT * dt);
  pointer.ex += (pointer.px - pointer.ex) * kl;
  pointer.ey += (pointer.py - pointer.ey) * kl;
  pointer.w += ((pointer.on ? 1 : 0) - pointer.w) * kl;
  subs.forEach((f) => f(t, dt));
  raf = requestAnimationFrame(loop);
}

/** Run f on every animation frame. Returns the unsubscribe function. */
export function onTick(f: Tick): () => void {
  listen();
  subs.add(f);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  return () => {
    subs.delete(f);
    if (!subs.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How much larger than designed the page is drawn (globals.css: 1rem is 16px up to a 1920 x 945 window,
    and grows with the window beyond). */
export const pageScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Seeded randomness, so generated art is the same on the server and in the browser. */
export const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

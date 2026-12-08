/* Page-wide motion: the glass light and the reveals.
   (The Earth moves itself, components/Earth.tsx.) */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, onTick, pointer, prefersReducedMotion } from './motion';

/** The rim light of every [data-glass] element turns toward the mouse:
    base angle, up to TURN degrees either way, within REACH px of its edge. */
const BASE = 135;
const TURN = 28;
const REACH = 260;

export function initGlass(): () => void {
  let els: HTMLElement[] = [];
  const collect = () => {
    els = Array.from(document.querySelectorAll<HTMLElement>('[data-glass]'));
  };
  collect();
  let frame = 0;
  let resting = false;
  return onTick(() => {
    if (++frame % 60 === 0) collect();
    const w = pointer.w;
    if (w < 0.002) {
      if (!resting) {
        els.forEach((el) => {
          el.style.removeProperty('--light');
          el.style.removeProperty('--near');
        });
        resting = true;
      }
      return;
    }
    resting = false;
    const H = window.innerHeight;
    const boxes = els.map((el) => el.getBoundingClientRect());
    boxes.forEach((b, i) => {
      if (b.bottom < -40 || b.top > H + 40 || !b.width) return;
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      const half = Math.max(b.width, b.height) / 2;
      const I = clamp((pointer.ex - cx - (pointer.ey - cy)) / (REACH + half), -1, 1);
      const near = clamp(1 - (Math.hypot(pointer.ex - cx, pointer.ey - cy) - half) / REACH, 0, 1);
      els[i].style.setProperty('--light', (BASE + TURN * I * w).toFixed(1) + 'deg');
      els[i].style.setProperty('--near', (near * w).toFixed(3));
    });
  });
}

/** .reveal elements rise in when they come into view, a few at a time, staggered. */
export function initReveals(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const items = gsap.utils.toArray<HTMLElement>('.reveal');
  if (prefersReducedMotion()) {
    gsap.set(items, { autoAlpha: 1, y: 0 });
    return () => {};
  }
  gsap.set(items, { autoAlpha: 0, y: 24 });
  const triggers = ScrollTrigger.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.07, overwrite: true });
      batch.forEach((el) => el.classList.add('is-in'));
    },
  });
  return () => triggers.forEach((st) => st.kill());
}

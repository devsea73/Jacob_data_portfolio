/* Page-wide motion: the glass light. (The Earth moves itself, components/Earth.tsx, and the parts of
   each screen fade in with the scroll, in globals.css.) */
import { clamp, onTick, pageScale, pointer } from './motion';

/** The rim light of every [data-glass] element turns toward the mouse:
    base angle, up to TURN degrees either way, within REACH px (as designed) of its edge. */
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
    const reach = REACH * pageScale();
    const boxes = els.map((el) => el.getBoundingClientRect());
    boxes.forEach((b, i) => {
      if (b.bottom < -40 || b.top > H + 40 || !b.width) return;
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      const half = Math.max(b.width, b.height) / 2;
      const I = clamp((pointer.ex - cx - (pointer.ey - cy)) / (reach + half), -1, 1);
      const near = clamp(1 - (Math.hypot(pointer.ex - cx, pointer.ey - cy) - half) / reach, 0, 1);
      els[i].style.setProperty('--light', (BASE + TURN * I * w).toFixed(1) + 'deg');
      els[i].style.setProperty('--near', (near * w).toFixed(3));
    });
  });
}

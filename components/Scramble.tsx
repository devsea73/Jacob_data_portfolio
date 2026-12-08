'use client';

/* Text that decodes, with GSAP's ScrambleTextPlugin: random characters that settle, left to right,
   into the real text.
   - <Decode>  decodes when it scrolls into view and whenever its text changes; with `every`, it
               scrambles again now and then (a random wait in that range, in seconds) while in view.
               Each word decodes on its own, a little after the one before, so the spaces stay and
               the lines break where they will in the end.
   - <Rotator> holds one phrase, then scrambles into the next, round and round, while in view. The
               text around it stays put: it is sized to its longest phrase.
   The page renders the real text first (and keeps it with JavaScript off). With reduced motion
   nothing scrambles: the rotator just changes phrase. */
import { Fragment, useEffect, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/lib/motion';

gsap.registerPlugin(ScrambleTextPlugin, ScrollTrigger);

/** The noise: letters, digits and a few signs (no < > &, as the plugin writes HTML). */
export const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz0123456789/=+*#%';
export const DIGITS = '0123456789';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html = (s: string) => ({ __html: escape(s) });

/** A scramble into `text` over `duration` s: all noise for the first part, then settling. */
const scramble = (text: string, chars: string, duration: number) => ({
  duration,
  ease: 'none',
  scrambleText: { text: escape(text), chars, revealDelay: duration * 0.35, speed: 0.55, oldClass: 'noise' },
});

/** Calls `on(inView)` as the element enters and leaves the screen. */
const watch = (el: Element, on: (inView: boolean) => void) =>
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (self) => on(self.isActive) });

type DecodeProps = {
  text: string;
  className?: string;
  chars?: string;
  /** seconds the decode takes */
  duration?: number;
  /** seconds to wait before the first decode */
  delay?: number;
  /** scramble again every so often while in view: [shortest, longest] wait in seconds */
  every?: [number, number];
  /** decode at once, not on scrolling into view (for text fixed to the screen) */
  now?: boolean;
};

export function Decode({ text, className, chars = NOISE, duration = 1.1, delay = 0, every, now = false }: DecodeProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [min, max] = every ?? [0, 0];

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    // (what callbacks start later is added to the context, so it all stops when the text changes)
    const ctx = gsap.context((self) => {
      let inView = false;
      const later = () =>
        max &&
        self.add(() =>
          gsap.delayedCall(gsap.utils.random(min, max), () => {
            again();
            later();
          }),
        );
      // every word at once, each settling a little after the one before
      const words = Array.from(el.children) as HTMLElement[];
      const run = (time: number, wait = 0, done?: () => void) =>
        self.add(() => {
          const sweep = gsap.timeline({ delay: wait, onComplete: done });
          const step = (time * 0.3) / Math.max(1, words.length - 1);
          words.forEach((word, k) => sweep.to(word, scramble(word.dataset.word!, chars, time * 0.7), k * step));
          return sweep;
        });
      const again = () => {
        if (inView && !document.hidden) run(duration * 0.75);
      };
      // the first decode, as it comes into view (as the .reveal fade does, lib/scenes.ts)
      const decode = () => run(duration, delay, later);
      if (now) {
        inView = true;
        decode();
      } else {
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: decode });
        watch(el, (on) => (inView = on));
      }
    });
    return () => ctx.kill();
  }, [text, chars, duration, delay, min, max, now]);

  // the words' insides belong to the animation, not to React; new text makes new words
  return (
    <span ref={ref} className={className}>
      {text.split(' ').map((word, k) => (
        <Fragment key={`${text}:${k}`}>
          {k > 0 && ' '}
          <span data-word={word} dangerouslySetInnerHTML={html(word)} />
        </Fragment>
      ))}
    </span>
  );
}

type RotatorProps = {
  words: string[];
  className?: string;
  chars?: string;
  /** seconds each phrase holds */
  hold?: number;
  /** seconds a change takes */
  duration?: number;
};

export function Rotator({ words, className, chars = NOISE, hold = 2.8, duration = 1.2 }: RotatorProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const key = words.join('|');

  useEffect(() => {
    const el = ref.current;
    if (!el || words.length < 2) return undefined;
    const still = prefersReducedMotion();
    const ctx = gsap.context((self) => {
      const loop = gsap.timeline({ repeat: -1, paused: true });
      words.forEach((_, k) => {
        const next = words[(k + 1) % words.length];
        if (still) loop.call(() => void (el.textContent = next), [], `+=${hold + 1}`);
        else loop.to(el, scramble(next, chars, duration), `+=${hold}`);
      });
      // turns only while on screen, starting after the page's own entrance
      let start: gsap.core.Tween | undefined;
      watch(el, (on) => {
        start?.kill();
        if (on) start = self.add(() => gsap.delayedCall(0.6, () => void loop.play())) as gsap.core.Tween;
        else loop.pause();
      });
    });
    return () => ctx.revert();
  }, [key, chars, hold, duration]); // eslint-disable-line react-hooks/exhaustive-deps

  const style = { '--words': words.length } as CSSProperties;
  return (
    <span className={'rotator' + (className ? ' ' + className : '')} style={style}>
      {/* every phrase, for screen readers and search; the moving one is for the eye only */}
      <span className="sr-only">{words.join(', ')}</span>
      {words.map((word) => (
        <span key={word} className="rotator__size" aria-hidden="true">
          {word}
        </span>
      ))}
      <span ref={ref} className="rotator__text" aria-hidden="true" dangerouslySetInnerHTML={html(words[0])} />
    </span>
  );
}

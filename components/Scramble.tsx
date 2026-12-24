'use client';

/* Text that decodes, with GSAP's ScrambleTextPlugin: random characters that settle, left to right,
   into the real text.
   - <Decode>  decodes whenever its text changes, as a flight board flips over. Each word decodes on its
               own, a little after the one before, so the spaces stay and the lines hold.
   - <Rotator> holds one phrase, then quickly scrambles into the next, round and round, while in view.
               The text around it stays put: it is sized to its longest phrase.
   Names, titles and the rest of what people come to read hold still. The page renders the real text
   first (and keeps it with JavaScript off). With reduced motion nothing scrambles: the rotator just
   changes phrase. */
import { Fragment, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { prefersReducedMotion } from '@/lib/motion';

gsap.registerPlugin(ScrambleTextPlugin);

/** The noise: letters, digits and a few signs (no < > &, as the plugin writes HTML). */
const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz0123456789/=+*#%';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html = (s: string) => ({ __html: escape(s) });

/** A scramble into `text` over `duration` s: all noise for the first part, then settling. */
const scramble = (text: string, duration: number) => ({
  duration,
  ease: 'none',
  scrambleText: { text: escape(text), chars: NOISE, revealDelay: duration * 0.3, speed: 0.55, oldClass: 'noise' },
});

export function Decode({ text, duration = 0.7 }: { text: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    const words = Array.from(el.children) as HTMLElement[];
    const step = (duration * 0.3) / Math.max(1, words.length - 1);
    const sweep = gsap.timeline();
    words.forEach((word, k) => sweep.to(word, scramble(word.dataset.word!, duration * 0.7), k * step));
    return () => void sweep.kill();
  }, [text, duration]);

  // the words' insides belong to the animation, not to React; new text makes new words
  return (
    <span ref={ref}>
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
  /** seconds each phrase holds */
  hold?: number;
  /** seconds a change takes */
  duration?: number;
};

export function Rotator({ words, className, hold = 3.6, duration = 0.6 }: RotatorProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const key = words.join('|');

  useEffect(() => {
    const el = ref.current;
    if (!el || words.length < 2) return undefined;
    const still = prefersReducedMotion();
    const loop = gsap.timeline({ repeat: -1, paused: true });
    words.forEach((_, k) => {
      const next = words[(k + 1) % words.length];
      if (still) loop.call(() => void (el.textContent = next), [], `+=${hold + 1}`);
      else loop.to(el, scramble(next, duration), `+=${hold}`);
    });
    // it turns only while it is on screen
    const io = new IntersectionObserver(([entry]) => void (entry.isIntersecting ? loop.play() : loop.pause()));
    io.observe(el.parentElement!);
    return () => {
      io.disconnect();
      loop.revert();
    };
  }, [key, hold, duration]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span className={'rotator' + (className ? ' ' + className : '')}>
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

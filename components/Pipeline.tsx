'use client';

import { CheckIcon, PauseIcon, PlayIcon, TriangleAlertIcon } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BOX, GOODS, image, NOTES } from '@/lib/goods';
import { CATEGORIES, stream, WINDOW, type Fault } from '@/lib/orders';
import { paint, scale, sheet, type Place, type Sheet } from '@/lib/scene';
import { cn } from '@/lib/utils';
import Picture from './Picture';
import { Button } from './ui/button';
import { Switch } from './ui/switch';

const dollars = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const count = (n: number, one: string, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;

const SAID = {
  start: 'Made-up shop orders come in and leave as sales, live in your browser.',
  price: ['The checks stop every one of them. Now switch them off and send more.', 'Prices 100 times too high are going straight into the sales.'],
  twice: ['An order that is sent twice still counts once.', 'The same orders are being counted twice.'],
  rush: ['Four times the orders, and the sales still add up.', 'Four times the orders, and nothing checks them.'],
  off: 'The checks are off, so whatever comes in counts. Watch the sales.',
  on: 'The checks are on again.',
};

/** Whether the visitor chose to run or to pause it, kept while they look at the résumé. */
let choice: boolean | undefined;

/** The working model on the first screen: a small data pipeline that a visitor can try to break. For those
    who prefer less motion it stands still until they start it. */
export default function Pipeline() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pause = useRef<HTMLButtonElement>(null);
  // the stream starts the same on the server and in the browser, and goes on where it was after a visit to the résumé
  const [sums, setSums] = useState(() => stream.sums());
  const [checks, setChecks] = useState(stream.checks);
  const [paused, setPaused] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [note, setNote] = useState(stream.checks ? SAID.start : SAID.off);
  const goes = useRef<(on: boolean) => void>(undefined);

  useEffect(() => {
    const root = stage.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const el = (name: string) => root.querySelector(`[data-part=${name}]`)!;
    const tracks = [...root.querySelectorAll('[data-part=track]')];
    const phone = window.matchMedia('(pointer: coarse)').matches;
    const style = getComputedStyle(root);
    const colour = (name: string) => style.getPropertyValue('--' + name).trim();
    const colours = { now: colour('now'), bad: colour('bad'), field: colour('field') };

    let place: Place | undefined;
    let pictures: Sheet | undefined;
    let size = '';
    let axis = scale(stream.sums().sales);
    let goal = axis;
    let frame = 0;
    let last = 0;
    let told = 0;
    let late = 0;
    let wanted = choice ?? !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;

    const draw = () => place && pictures && paint(ctx, place, pictures, axis, colours);
    // the canvas covers what moves, and no more: from the first category to the pile, as wide as the window
    const measure = () => {
      const box = root.getBoundingClientRect();
      const [lanes, gate, tray] = ['lanes', 'gate', 'tray'].map((name) => el(name).getBoundingClientRect());
      const width = box.width;
      const height = tray.bottom - lanes.top;
      if (!width || !height) return;
      cv.style.top = lanes.top - box.top + 'px';
      cv.style.height = height + 'px';
      const ratio = phone ? Math.min(2, window.devicePixelRatio) : window.devicePixelRatio; // sharp at every zoom
      const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (cv.width !== w || cv.height !== h) [cv.width, cv.height] = [w, h];
      ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
      place = {
        width,
        height,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
        gate: gate.left - box.left,
        tray: (tray.top + tray.bottom) / 2 - lanes.top,
        lanes: lanes.height,
        tracks: tracks.map((t) => {
          const r = t.getBoundingClientRect();
          return { y: r.top + r.height / 2 - lanes.top, w: r.right - gate.left, h: r.height };
        }),
      };
      const now = [place.rem, place.gate, place.tracks[0].h, ratio].join();
      if (now !== size) pictures = sheet(place, ratio, style.fontFamily, colours.field);
      size = now;
      draw();
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const passed = time - last;
      if (passed < (late > 60 ? 30 : 14)) return; // 60 pictures a second, or 30 once too many of those came late
      if (late <= 60) late = Math.max(0, late + (passed > 24 ? 4 : -1));
      last = time;
      const dt = Math.min(0.1, passed / 1000);
      stream.step(dt);
      if (time - told > 240) {
        told = time;
        const latest = stream.sums();
        goal = scale(latest.sales);
        setSums(latest);
      }
      axis += (goal - axis) * (1 - Math.exp(-dt * 5));
      draw();
    };
    const check = () => {
      const on = wanted && visible && !document.hidden;
      if (on && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!on && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    goes.current = (on) => {
      wanted = on;
      check();
    };

    measure();
    setDrawn(true);
    setPaused(!wanted);
    setWaiting(!wanted && choice === undefined);
    check();
    const sized = new ResizeObserver(measure);
    [root, el('gate'), ...tracks].forEach((e) => sized.observe(e));
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      check();
    });
    seen.observe(root);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(draw);
    return () => {
      goes.current = undefined;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const go = (on: boolean) => {
    choice = on;
    setPaused(!on);
    setWaiting(false);
    goes.current?.(on);
  };
  // its button goes away, so whoever pressed it goes on at Pause
  const start = () => {
    go(true);
    pause.current?.focus({ preventScroll: true });
  };
  const send = (fault: Fault) => {
    stream.send(fault);
    setNote(SAID[fault][checks ? 0 : 1]);
    go(true);
  };
  const rush = () => {
    stream.rush();
    setNote(SAID.rush[checks ? 0 : 1]);
    go(true);
  };
  const toggle = (on: boolean) => {
    const bad = stream.chart.flat().filter((o) => o.fault).length;
    stream.setChecks(on);
    setChecks(on);
    setSums(stream.sums());
    setNote(!on ? SAID.off : bad ? `The checks are on again and took ${count(bad, 'bad order')} out. The sales are right.` : SAID.on);
    go(true);
  };

  const { price, twice } = sums.caught;
  const wrong = sums.wrong >= 0.5;
  const axis = scale(sums.sales); // until the canvas takes over
  const line = checks ? 'border-now' : 'border-dashed border-field-muted/60';

  return (
    <div id="pipeline" ref={stage} className="relative mt-8 lg:mt-10 noscript:hidden print:hidden">
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute left-0 w-full" />
      <div className="wrap relative grid grid-cols-[3fr_0_10fr] sm:grid-cols-[2fr_0_3fr]">
        <div className="max-sm:col-span-3 sm:pr-12">
          <h2 className="text-xl font-semibold sm:text-2xl">Try to break this pipeline</h2>
          <div role="status" className="mt-1 min-h-14 text-pretty text-field-muted">
            {!waiting && note}
            {waiting && (
              <Button type="button" variant="now" size="sm" className="mt-1.5" onClick={start}>
                <PlayIcon /> Start the pipeline
              </Button>
            )}
          </div>
        </div>
        <div className="max-sm:col-span-3 max-sm:mt-3 sm:col-start-3 sm:self-end sm:pb-12 sm:text-right lg:pb-2">
          <p className="text-field-muted">Sales, last {WINDOW} seconds</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-4 sm:flex-row-reverse">
            <span className={cn('display text-4xl tabular-nums transition-colors sm:text-[2.75rem]', wrong && 'text-bad')}>{dollars(sums.total)}</span>
            <span className={cn('inline-flex items-center gap-1.5 font-semibold', wrong ? 'text-bad' : 'text-before')}>
              {wrong ? <TriangleAlertIcon className="size-4.5" /> : <CheckIcon className="size-4.5" />}
              {wrong ? `${dollars(sums.wrong)} too much` : 'Correct'}
            </span>
          </p>
        </div>

        {/* the switch sits on the line, like a valve */}
        <div className="relative col-start-2 h-11 max-sm:mt-3 sm:row-start-1 sm:self-end">
          <label className="absolute top-0 -left-5.5 flex h-11 cursor-pointer items-center gap-2.5 font-semibold whitespace-nowrap">
            <Switch checked={checks} onCheckedChange={toggle} />
            <span>
              Checks <span aria-hidden="true">{checks ? 'on' : 'off'}</span>
            </span>
          </label>
        </div>
        <div data-part="gate" className={cn('relative col-start-2 row-start-4 -ml-px border-l-2 sm:row-start-2', line)} />
        <ul data-part="lanes" className="col-start-3 row-start-4 grid h-[clamp(13.5rem,32svh,20rem)] grid-rows-5 sm:row-start-2" style={drawn ? undefined : ({ '--note': image(NOTES.money) } as CSSProperties)}>
          {CATEGORIES.map((name, i) => (
            <li key={name} className="grid grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,1fr)_6rem_5.25rem] sm:gap-x-4">
              <span className="flex items-center gap-1.5 pl-4 text-sm leading-none sm:gap-2 sm:pl-0 sm:text-base">
                <Picture art={GOODS[i]} className="size-4 shrink-0 sm:size-6" />
                {name}
              </span>
              <span data-part="track" aria-hidden="true" className="order-1 col-span-2 h-4.5 sm:-order-1 sm:col-span-1 sm:h-7">
                {!drawn && <span className="block h-full bg-(image:--note) bg-size-[auto_100%] bg-repeat-x" style={{ width: (sums.sales[i] / axis) * 100 + '%' }} />}
              </span>
              <span className="text-right text-sm leading-none tabular-nums sm:text-base">{dollars(sums.sales[i])}</span>
            </li>
          ))}
        </ul>

        {/* the box at the end of the line, and what is in it */}
        <div data-part="tray" aria-hidden="true" className="relative col-start-2 row-start-5 sm:row-start-3">
          <span className={cn('absolute top-0 bottom-[calc(50%+0.7rem)] -left-px border-l-2', line)} />
          {!drawn && [BOX.back, BOX.front].map((art, i) => <Picture key={i} art={art} className="absolute top-1/2 left-0 w-9 max-w-none -translate-1/2" />)}
        </div>
        <div className="col-start-3 row-start-5 flex min-h-14 items-center gap-3 pl-6 text-[0.9375rem] sm:row-start-3 sm:pl-8">
          <p className="flex flex-wrap gap-x-3 leading-snug">
            <strong className="font-semibold text-bad">{price + twice} set aside</strong>
            <span className="text-field-muted">
              {count(price, 'wrong price')}, {count(twice, 'duplicate')}
            </span>
          </p>
          <Button ref={pause} type="button" variant="field-ghost" size="sm" className="-mr-2 ml-auto max-sm:px-3 sm:-mr-4" aria-label={paused ? 'Play' : 'Pause'} onClick={() => go(paused)}>
            {paused ? <PlayIcon /> : <PauseIcon />}
            <span className="max-sm:hidden">{paused ? 'Play' : 'Pause'}</span>
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-xl:col-span-3 max-xl:mt-2 xl:row-start-3">
          <Button type="button" variant="field" size="sm" onClick={() => send('price')}>
            Send wrong prices
          </Button>
          <Button type="button" variant="field" size="sm" onClick={() => send('twice')}>
            Send duplicates
          </Button>
          <Button type="button" variant="field" size="sm" onClick={rush}>
            Rush hour
          </Button>
        </div>
      </div>
    </div>
  );
}

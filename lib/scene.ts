/* Draws the pipeline on the first screen. Orders drift in as what was bought, each with its price tag, and
   line up by category. At the checks they turn into banknotes, which come out on the other side and fan out
   in the chart: of each, as much is seen as its price is worth, so a row is as long as its sales. Faulty
   orders fall into the box. */

import { BOX, GOODS, NOTES, type Art } from './goods';
import { LEAVING, stream, WINDOW, type Order } from './orders';

/** Where things are on the canvas, in pixels, read from the page itself. */
export type Place = { width: number; height: number; rem: number; gate: number; tray: number; lanes: number; tracks: { y: number; w: number; h: number }[] };

const FLIGHT = 0.75; // seconds from the checks to the chart
const COOLS = [0.7, 3.7]; // a new banknote is golden, and then like the others
const MARGIN = 2; // around each picture on the sheet

/** How much money the full width of the chart stands for: it follows the best category. */
export const scale = (sales: number[]) => Math.max(1800, Math.max(...sales) * 1.12);

const out = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3; // fast, then gentle
const between = (a: number, b: number, t: number) => a + (b - a) * t;
const limit = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

type Name = 'good0' | 'good1' | 'good2' | 'good3' | 'good4' | keyof typeof NOTES | keyof typeof BOX;
/** All pictures in the size they are shown in: copying them from here is far quicker than drawing them again each time. */
export type Sheet = { canvas: HTMLCanvasElement; ratio: number; font: string; at: Record<Name, { x: number; w: number; h: number }> };

export function sheet(p: Place, ratio: number, font: string, field: string): Sheet {
  const good = limit(p.gate * 0.09, 1.5 * p.rem, 2.4 * p.rem);
  const note = p.tracks[0].h / NOTES.money.height;
  const box = (2.25 * p.rem) / BOX.back.width;
  const all: [Name, Art, number][] = [
    ...GOODS.map((art, i): [Name, Art, number] => [`good${i}` as Name, art, good / art.width]),
    ...Object.entries(NOTES).map(([name, art]): [Name, Art, number] => [name as Name, art, note]),
    ...Object.entries(BOX).map(([name, art]): [Name, Art, number] => [name as Name, art, box]),
  ];
  const at = {} as Sheet['at'];
  let x = MARGIN;
  for (const [name, art, size] of all) {
    at[name] = { x, w: art.width * size, h: art.height * size };
    x += Math.ceil(at[name].w) + MARGIN * 2;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(x * ratio);
  canvas.height = Math.ceil((Math.max(...Object.values(at).map((a) => a.h)) + MARGIN * 2) * ratio);
  const ctx = canvas.getContext('2d')!;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [name, art, size] of all) {
    ctx.setTransform(size * ratio, 0, 0, size * ratio, at[name].x * ratio, MARGIN * ratio);
    const paths = art.layers.map(([d]) => new Path2D(d));
    // a thin edge in the colour of the background keeps those that overlap apart
    ctx.strokeStyle = field;
    art.layers.forEach(([, , line = 0], i) => {
      ctx.lineWidth = line + 2.2 / size;
      ctx.stroke(paths[i]);
    });
    art.layers.forEach(([, colour, line], i) => {
      ctx.fillStyle = ctx.strokeStyle = colour;
      if (line) {
        ctx.lineWidth = line;
        ctx.stroke(paths[i]);
      } else ctx.fill(paths[i]);
    });
  }
  return { canvas, ratio, font, at };
}

/** One picture of the stream. */
export function paint(ctx: CanvasRenderingContext2D, p: Place, s: Sheet, axis: number, colours: Record<'now' | 'bad' | 'field', string>) {
  const { now } = stream;
  ctx.clearRect(0, 0, p.width, p.height);
  const size = s.at.good0.w;
  const half = size / 2;
  const { w: wide, h: tall } = s.at.money;
  const crisp = (v: number) => Math.round(v * s.ratio) / s.ratio;

  /** Puts a picture with its middle at x, y. */
  const put = (name: Name, x: number, y: number, times = 1) => {
    const { x: from, w, h } = s.at[name];
    const [wider, higher] = [w + MARGIN * 2, h + MARGIN * 2];
    ctx.drawImage(s.canvas, (from - MARGIN) * s.ratio, 0, wider * s.ratio, higher * s.ratio, x - (wider / 2) * times, y - (higher / 2) * times, wider * times, higher * times);
  };

  /** How high an order is on its way in: at first anywhere, and at the checks in the row of its category. */
  const height = (o: Order, x: number) => {
    const left = limit((p.gate - x) / (p.gate * 0.6), 0, 1);
    const apart = Math.min(1, p.gate / p.lanes) * left * left * (3 - 2 * left);
    return between(p.tracks[o.category].y, between(half * 1.1, p.lanes - half * 1.5, o.lane), apart) + Math.sin(now * 1.4 + o.id) * p.rem * 0.25 * left;
  };

  // the price tags: a narrow shop window has room for the wrong ones only
  const tags = p.gate > size * 7;
  const letters = Math.max(0.68 * p.rem, size * 0.3);
  ctx.font = `600 ${letters}px ${s.font}`;
  const tag = (o: Order) => {
    o.tag ??= o.fault === 'twice' ? 'copy' : '$' + Math.round(o.price).toLocaleString('en-US');
    const w = ctx.measureText(o.tag).width + letters * 1.25;
    return { w, left: tags ? size * 0.06 : -w / 2 };
  };

  /** What was bought, with its price tag. */
  const order = (o: Order, x: number, y: number, turn = 0, times = 1) => {
    ctx.save();
    ctx.translate(x, y);
    if (turn) ctx.rotate(turn);
    if (times !== 1) ctx.scale(times, times);
    put(`good${o.category}` as Name, 0, 0);
    if (tags || o.fault) {
      const { w, left } = tag(o);
      const h = letters * 1.42;
      const [top, cut] = [size * 0.2, h * 0.3];
      ctx.beginPath();
      ctx.moveTo(left + cut, top);
      ctx.lineTo(left + w, top);
      ctx.lineTo(left + w, top + h);
      ctx.lineTo(left + cut, top + h);
      ctx.lineTo(left, top + h - cut);
      ctx.lineTo(left, top + cut);
      ctx.closePath();
      ctx.strokeStyle = colours.field;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = o.fault ? colours.bad : '#f6f3ea';
      ctx.fill();
      ctx.fillStyle = colours.field;
      ctx.fillRect(left + letters * 0.32, top + h / 2 - letters * 0.12, letters * 0.24, letters * 0.24);
      ctx.fillText(o.tag!, left + letters * 0.9, top + h * 0.75);
    }
    ctx.restore();
  };

  // an order is goods up to the checks and money from there on, also while it is half way
  const goods: (() => void)[] = [];
  const money: (() => void)[] = [];

  // the chart: every banknote ends where the sales up to it end, so the next one covers most of it
  stream.chart.forEach((row, i) => {
    const track = p.tracks[i];
    const y = crisp(track.y);
    let end = 0;
    let top: { o: Order; right: number } | undefined;
    const lay = () => {
      if (!top) return;
      const { o, right } = top;
      const x = crisp(p.gate + right) - wide / 2;
      const old = o.fault ? 0 : limit((now - o.counted! - COOLS[0]) / (COOLS[1] - COOLS[0]), 0, 1);
      put(o.fault ? 'wrong' : old < 1 ? 'fresh' : 'money', x, y);
      if (old > 0 && old < 1) {
        ctx.globalAlpha = old;
        put('money', x, y);
        ctx.globalAlpha = 1;
      }
    };
    const pile: [Order, number][] = [];
    for (const o of row) {
      const age = now - o.counted!;
      const w = (o.price / axis) * track.w * (age > WINDOW ? 1 - out((age - WINDOW) / LEAVING) : 1);
      const t = out(age / FLIGHT);
      const pieces = Math.max(1, Math.ceil(w / (wide * 0.4))); // a price that is too high takes many of them
      for (let k = 1; k <= pieces; k++) {
        const right = end + (w * k) / pieces;
        if (right > track.w + 0.5) break;
        if (t < 1) {
          // on its way from the checks to its place
          const x = between(p.gate, p.gate + right - wide / 2, t);
          if (k === 1 && x - half < p.gate) goods.push(() => order(o, x, y));
          money.push(() => put(o.fault ? 'wrong' : 'fresh', x, y));
          if (o.fault) o.last = { x, y, note: true };
        } else {
          pile.push([o, right]);
          if (o.fault) o.last = { x: p.gate + right - wide / 2, y, note: true };
        }
      }
      end += w;
    }
    money.unshift(() => {
      for (const [o, right] of pile) {
        if (top && right - top.right >= 0.5) lay(); // or else the next one hides it
        top = { o, right };
      }
      lay();
    });
  });

  // where the way in is short, they set out later, so that fewer are on it
  const share = Math.min(1, (0.2 * p.gate * p.lanes) / (16 * size * size));
  for (const o of stream.coming) {
    if (o.sent > now) continue;
    const t = 1 - (1 - (now - o.sent) / (o.due - o.sent)) / share;
    if (t <= 0) continue;
    let x = between(-size, p.gate, t);
    if (o.fault && stream.checks) {
      const { left, w } = tag(o);
      x = Math.min(x, p.gate - Math.max(half, left + w)); // stopped, with its price in sight
    }
    const y = height(o, x);
    const turn = o.tilt * 0.26 * limit((p.gate - size * 1.5 - x) / (p.gate * 0.2), 0, 1);
    goods.push(() => order(o, x, y, turn));
    if (o.fault) o.last = { x, y };
    if (x + wide / 2 > p.gate && !(o.fault && stream.checks)) money.push(() => put(o.fault ? 'wrong' : 'fresh', x, y));
  }

  // each on its side of the checks
  for (const [from, to, things] of [[0, p.gate, goods], [p.gate, p.width, money]] as const) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(from, 0, to - from, p.height);
    ctx.clip();
    things.forEach((draw) => draw());
    ctx.restore();
  }

  // the line lights up where an order passes it, or is stopped
  for (let i = stream.log.length - 1; i >= 0; i--) {
    const o = stream.log[i];
    const t = (now - o.due) / 0.35;
    if (t > 1.5) break;
    if (t > 1) continue;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = o.aside ? colours.bad : colours.now;
    ctx.fillRect(p.gate - p.rem * 0.14, p.tracks[o.category].y - half, p.rem * 0.28, size);
  }
  ctx.globalAlpha = 1;

  put('back', p.gate, p.tray);
  for (const o of stream.leaving) {
    const t = Math.min(1, now - o.aside!);
    const from = o.last ?? { x: p.gate - half, y: p.tracks[o.category].y };
    const x = between(from.x, p.gate, from.note ? out(t * 2.6) : t * t); // clear of the names: goods fall in front of the line, notes go back to it first
    const y = between(from.y, p.tray + tall * 0.1, t * t);
    const times = between(1, 0.42, t);
    if (from.note) put('wrong', x, y, times);
    else order(o, x, y, 0, times);
  }
  put('front', p.gate, p.tray);
}

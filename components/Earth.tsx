'use client';

/* The Earth behind the screens, drawn by react-globe.gl (three.js) with NASA's night-lights imagery.
   It stays fixed while the page scrolls and has three views:
     0. Profile    the globe beside the text, swaying gently, home pinned and the stack's logos in
                   orbit. If a move of the career is long enough to read from here, a plane tours it;
     1. Experience closer in, the selected role's move framed beside the text: the plane boards, flies
                   it once with the camera following, lands and stays, a flight card keeping count;
     2. Horizon    (platform, skills & contact) the bare top of the globe along the bottom of the
                   screen, clear of the text, rising a little for the last one. On a phone those screens
                   cover it, so it stops drawing, but it shows again at the foot of the page.
   In a window too small for the globe and its marks (COMPACT) the first two give way to one more:
     3. Backdrop   the bare globe at the right edge, behind the text.
   It takes no pointer input: the page scrolls over it. Until it is ready, and wherever it can't be
   drawn, its still picture stands in (.earth__poster, components/Portfolio.tsx). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import type { PerspectiveCamera } from 'three';
import { orbit, places, roles, type PlaceId, type Role } from '@/lib/content';
import { cart, cruise, flightPath, geo, greatCircle, milesBetween, project, type LatLng } from '@/lib/flight';
import type { Glyph, Glyphs } from '@/lib/icons';
import { clamp, easeInOutCubic, pageScale, prefersReducedMotion } from '@/lib/motion';
import { makeAir, nightSide } from '@/lib/night';
import FlightCard, { grouped, milesText, type Move, type Status } from './FlightCard';

const RAD = Math.PI / 180;
const TURN_MS = 1600; // how long the move between screens takes

/* The orbit: a ring tilted `tilt`° to the equator, crossing it northbound at `node`° longitude,
   `alt` globe radii up. The stack is spread evenly round it and goes once round in `lap` seconds. */
const ORBIT = { alt: 0.32, tilt: 30, node: -160, lap: 110 };
function onOrbit(theta: number) {
  const t = theta * RAD;
  const i = ORBIT.tilt * RAD;
  const lng = ORBIT.node + Math.atan2(Math.cos(i) * Math.sin(t), Math.cos(t)) / RAD;
  return { lat: Math.asin(Math.sin(i) * Math.sin(t)) / RAD, lng: ((lng + 540) % 360) - 180 };
}
const PATH = [{ points: Array.from({ length: 181 }, (_, k) => onOrbit(k * 2)) }];

type Sat = { kind: 'sat'; id: string; name: string; glyph: Glyph; lat: number; lng: number };
type Spot = { kind: 'place'; id: PlaceId; name: string; sub: string; glyph: Glyph; lat: number; lng: number };
type Plane = { kind: 'plane'; id: 'plane'; glyph: Glyph; lat: number; lng: number; alt: number };
type Marker = Sat | Spot | Plane;
type Side = 'right' | 'left' | 'above' | 'below';
type Labelled = HTMLElement & { widths?: { full: number } };
type Box = number[];

/* The career, as moves between the places it happened, each in the year the new role began: taken from
   the roles (lib/content.ts), oldest first. */
type Link = { from: PlaceId; to: PlaceId; role: Role['id']; year: string; miles: number };
const roleOf = (id: Role['id']) => roles.find((r) => r.id === id)!;
const years = (r: Role) => r.when.match(/\d{4}/g) ?? [''];
const CAREER = [...roles].reverse();
const LINKS: Link[] = CAREER.slice(1)
  .map((r, k) => ({ from: CAREER[k].place, to: r.place, role: r.id, year: years(r)[0] }))
  .filter((l) => l.from !== l.to)
  .map((l) => ({ ...l, miles: milesBetween(places[l.from], places[l.to]) }));
const PLACE_IDS = Object.keys(places) as PlaceId[];
/* What the plane's tag says before the first move. */
const [FIRST] = CAREER;
const SET_OUT = `${places[FIRST.place].code} · ${FIRST.kind === 'education' ? `Class of ${years(FIRST).at(-1)}` : FIRST.org}`;

/* A place's badge stands on a short stem over its dot (leaving the dot for the plane to land on).
   It leans aside where it would cover another: these are the ways it can lean, in degrees from
   pointing right, upright first. */
const STEM = 12; // marks' pixels (Size.u), dot to badge (globals.css: .spot --reach)
const LEANS = { left: [-90, -128, -152, -52, -28, 90, 128, 52], right: [-90, -52, -28, -128, -152, 90, 52, 128] };

/* ---- the flights ------------------------------------------------------------------------------ */

const ARC_SCALE = 0.5; // how high an arc rises for its length (arcAltitudeAutoScale)
const TOUR_MILES = 600; // a shorter hop can't be made out on the whole globe: the tour leaves it out
/** One move, wheels up to touchdown: a short hop takes less time than a flight across the country. */
const flyMs = (loop: boolean, miles: number) => (loop ? 4800 : Math.min(5600, 2600 + 1.7 * miles));
const HOLD_MS = 1500; // on the ground between moves, on the tour
const PARK_MS = 5200; // parked at the end of the tour before it starts again
const AWAY_MS = 900; // the trails wipe away and the plane fades out
const FADE_MS = 600; // a mark is gone by then: it fades out in 500 (globals.css: .sat)
const PATHS = LINKS.map((l) => flightPath(places[l.from], places[l.to], ARC_SCALE));

/** What the plane flies: on the first and last screens the whole career, round and round; on the
    experience screen the move into the selected role, once (the moves before it already flown). The
    first role has no move into it: the plane waits where the route starts. */
type Plan = { legs: number[]; loop: boolean; before: number };
function planFor(key: Role['id'] | 'tour'): Plan {
  if (key === 'tour') return { legs: LINKS.flatMap((l, k) => (l.miles >= TOUR_MILES ? [k] : [])), loop: true, before: 0 };
  const own = LINKS.findIndex((l) => l.role === key);
  return own >= 0 ? { legs: [own], loop: false, before: own } : { legs: [], loop: false, before: 0 };
}
/** The places pinned on the first screen: home, and the stops of the tour if there is one. */
const PINNED = new Set<string>(['kc', ...planFor('tour').legs.flatMap((k) => [LINKS[k].from, LINKS[k].to])]);
type Phase = 'board' | 'fly' | 'arrived' | 'away';
type Flight = { plan: Plan; leg: number; phase: Phase; since: number; wait: number };

/** An arc on the globe: a move's planned route (dotted), or the part of it flown so far, from `a` to
    `b` (shares of the way); `done` once it is behind the plane. */
type Arc = { kind: 'plan' | 'trail'; from: PlaceId; to: PlaceId; a: number; b: number; done: boolean };

type Pulse = { lat: number; lng: number; warm?: boolean; burst?: boolean; unseen?: boolean };
// one pulse object per place, so a ring keeps its rhythm while the others come and go
const pulseAt = (id: PlaceId): Pulse => ({ lat: places[id].lat, lng: places[id].lng, warm: id !== 'kc' });
const PULSE = Object.fromEntries(PLACE_IDS.map((id) => [id, pulseAt(id)])) as Record<PlaceId, Pulse>;
/* What a view doesn't show stays in the scene, invisible. Taking it out would throw away the shader it
   is drawn with, and compiling that again when it comes back stalls the page in mid-glide. */
const UNSEEN = 'rgba(0, 0, 0, 0)';
const UNSEEN_PULSE: Pulse = { ...pulseAt('kc'), unseen: true };

const easeInOutSine = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

/* ---- where the camera looks from, for each screen ---------------------------------------------- */

/** The picture is composed on a frame this many screens tall, of which the canvas shows the screen
    (`setViewOffset`): the longer lens keeps the globe round, and it can sit half out of view. */
const VIEW = 1.5;
/** The altitude, in globe radii, at which the globe's radius on screen is `r` px, on a screen `h` px
    tall (the camera sees 25° either side of centre, vertically, over the whole frame). */
const altitudeFor = (r: number, h: number) => 1 / Math.sin(Math.atan((r * Math.tan(25 * RAD)) / ((VIEW * h) / 2))) - 1;
/** How far south of a route the camera sits, in degrees, so its arc rises up the screen. */
const TILT = 16;
/** The still picture is this many times as wide as the globe in it, to hold the atmosphere's glow. */
const POSTER = 1.3;

/** The screen, in px: where the first screen's text ends (`from`) and the experience screen's begins
    (`clip`), and where the globe goes on the first screen, which is where its still picture is
    (.earth__poster, placed by globals.css): `x`, `y` from the middle of the screen, `r` its radius.
    The page is drawn larger in a window larger than it was designed for: `rem` is how much. The marks on
    the globe go by a pixel of their own, `u`, which is smaller on a small globe (globals.css: --u). */
type Size = { w: number; h: number; narrow: boolean; bare: boolean; covered: boolean; rem: number; u: number; from: number; clip: number; hero: { x: number; y: number; r: number } };
/** The layout with the globe above the text, not beside it, the one with the globe bare behind the text, and
    those whose last screens cover the globe (keep all three in step with globals.css). */
const NARROW = '(max-width: 899px) and (min-height: 501px), (max-width: 599px) and (min-height: 431px)';
const COMPACT = '(max-width: 599px) and (max-height: 430px), (max-height: 299px)';
const COVERED = '(max-width: 1023px), (max-height: 500px)';
/** The marks keep their full size on a globe of this radius or more (in the page's own pixels). */
const FULL_MARKS = 95;
type Pose = { lat: number; lng: number; altitude: number; x: number; y: number; view: number; track?: (s: number) => LatLng };

/** How many of the canvas's pixels go to one of the page's: as many as the screen has, so the globe is as
    sharp as the text at any zoom. (Zoomed in, the page's pixels grow; zoomed out they shrink, and a canvas
    that didn't would be drawn at many times what the screen can show, a frame a second.) It goes above 2
    only for a mouse's zoom and while the canvas is no larger than a laptop's screen, as a phone's screen
    is finer than the globe needs. `most` is how many pixels in all this computer can draw in good time.
    (It is a hair over: three.js rounds the canvas down, and 944.9999 rows would be one short.) */
const LAPTOP = 2.1e6;
const UHD = 8.3e6;
function sharpness(w: number, h: number, most: number) {
  const screen = (window.devicePixelRatio || 1) * (window.visualViewport?.scale ?? 1);
  const mouse = window.matchMedia('(pointer: fine)').matches;
  return 1.00001 * Math.min(screen, Math.max(2, mouse ? Math.sqrt(LAPTOP / (w * h)) : 0), Math.sqrt(most / (w * h)));
}
/** A canvas larger than a laptop's screen may be too large for the graphics card. Where it gets fewer frames
    a second than this, for three counts running, it is drawn with fewer pixels, till the globe turns
    smoothly. (30 a second is no sign of that: a browser saving power draws no more.) */
const SLOW = 26;
const COUNT_MS = 1300;

/** Where the globe sits for a view: its centre `x`, `y` px from the middle of the screen, and how far
    away. */
function poseFor(view: number, role: Role['id'], size: Size, end: boolean): Pose {
  const { w, h, rem, hero, covered } = size;
  if (view === 1) return movePose(role, size);
  if (view === 2) {
    // a horizon: the top of a large globe along the bottom of the screen, North America on its rim (lower
    // in a short or narrow window, where the text comes down further, and on the platform screen, whose
    // text goes lowest). Where it shows only at the foot of the page it rises clear of the last line.
    const r = covered ? Math.max(1.7 * h, 1.15 * w) : 1.7 * h;
    const top = covered ? Math.min(0.84 * h, h - 68 * rem) : ((h < 800 || w < 1280 ? 0.92 : 0.87) + (end ? 0 : 0.055)) * h;
    return { lat: 6, lng: -95, altitude: altitudeFor(r, h), x: 0, y: top + r - h / 2, view };
  }
  return { lat: 28, lng: -97, altitude: altitudeFor(hero.r, h), x: hero.x, y: hero.y, view };
}

/** The experience screen: close in on the selected role's move, framed in the space beside the text
    (above it, on a phone). The camera sits south of the route and, as the plane flies, slides along
    with it (`track`, by how far the plane has come), so the move stays in frame from end to end. */
function movePose(role: Role['id'], { w, h, narrow, clip }: Size): Pose {
  const own = LINKS.find((l) => l.role === role);
  const here = places[roleOf(role).place];
  const [a, b] = own ? [places[own.from], places[own.to]] : [here, here];
  const { at } = greatCircle(a, b);
  // a short hop is seen from closer in, and from further south to keep the horizon in the picture
  const near = clamp(1400 / (own ?? LINKS[0] ?? { miles: 1400 }).miles, 1, 1.7);
  const tilt = TILT + 20 * (near - 1);
  const track = (s: number) => {
    const m = at(0.42 + 0.16 * s);
    return { lat: m.lat - tilt, lng: m.lng };
  };
  // (a little smaller for a single place)
  const r = (narrow ? Math.min(0.8 * w, 0.36 * h) : Math.min(0.44 * w, 0.66 * h)) * near * (own ? 1 : 0.86);
  const altitude = altitudeFor(r, h);
  // the route as the camera sees it halfway, and where on the screen it should be
  const points = own ? flightPath(a, b, ARC_SCALE).getPoints(16) : [cart(a)];
  const seen = points.map((v) => project(track(0.5), 1 + altitude, VIEW * h, v));
  const span = (k: 'x' | 'y') => (Math.min(...seen.map((q) => q[k])) + Math.max(...seen.map((q) => q[k]))) / 2;
  const [tx, ty] = narrow ? [0, -0.26 * h] : [(clip || 0.43 * w) / 2 - w / 2, -0.06 * h];
  const look = track(0);
  return { lat: look.lat, lng: look.lng, altitude, x: tx - span('x'), y: ty - span('y'), view: 1, track };
}

/* ---- markers --------------------------------------------------------------------------------- */

function svgOf(glyph: Glyph) {
  const color = glyph.color ? ` style="color:${glyph.color}"` : '';
  return `<svg viewBox="${glyph.viewBox}"${color} aria-hidden="true">${glyph.body}</svg>`;
}

/** A marker's element: a dot, a logo badge or the plane (an <i>), and its label (a <span>); a place
    also has its badge on a stem. The icons are built on the server from the icon sets (lib/icons.ts). */
function makeMarker(d: Marker): HTMLElement {
  const el = document.createElement('div');
  const mark = document.createElement('i');
  const label = document.createElement('span');
  el.className = d.kind === 'sat' ? 'sat' : d.kind === 'plane' ? 'plane' : 'spot';
  el.dataset.id = d.id;
  if (d.kind === 'sat') {
    mark.innerHTML = svgOf(d.glyph);
    label.textContent = d.name;
  } else if (d.kind === 'plane') {
    mark.innerHTML = svgOf(d.glyph);
  } else {
    const name = document.createElement('b');
    const sub = document.createElement('em');
    name.textContent = d.name;
    sub.textContent = d.sub;
    label.append(name, sub);
  }
  el.setAttribute('aria-hidden', 'true');
  el.append(mark);
  if (d.kind === 'place') {
    const stem = document.createElement('div');
    const badge = document.createElement('div');
    stem.className = 'spot__stem';
    badge.className = 'spot__badge';
    badge.innerHTML = svgOf(d.glyph);
    el.append(stem, badge);
  }
  el.append(label);
  return el;
}

/** A label's width in px, measured once (0 while it isn't on the page or is hidden). */
function widthOf(el: Labelled) {
  if (el.widths) return el.widths.full;
  const quiet = el.hasAttribute('data-quiet');
  el.removeAttribute('data-quiet');
  const full = el.querySelector('span')!.offsetWidth;
  if (quiet) el.setAttribute('data-quiet', '');
  if (full > 0) el.widths = { full };
  return full;
}

/* Layer accessors live out here so they keep their identity from frame to frame: react-globe.gl
   re-applies any prop whose value changes, and the satellites and the plane move on every frame. */
const markerAlt = (d: object) => {
  const m = d as Marker;
  return m.kind === 'sat' ? ORBIT.alt : m.kind === 'plane' ? m.alt : 0.005;
};
const markerVisibility = (el: HTMLElement, visible: boolean) => el.toggleAttribute('data-hidden', !visible);

// The arcs: each move's route dotted, and over it the part flown, drawn with the arc's own dash
// (three-globe measures it from the far end: a dash `b - a` long, starting `1 - b` from there, and a
// gap too long to repeat it). The move in the air is a contrail, faint where it began and brightest
// at the plane; the moves behind it turn from amber to teal.
const arcStartLat = (d: object) => places[(d as Arc).from].lat;
const arcStartLng = (d: object) => places[(d as Arc).from].lng;
const arcEndLat = (d: object) => places[(d as Arc).to].lat;
const arcEndLng = (d: object) => places[(d as Arc).to].lng;
const arcStroke = (d: object) => ((d as Arc).kind === 'plan' ? 0.16 : 0.38);
const arcDashLength = (d: object) => ((d as Arc).kind === 'plan' ? 0.014 : (d as Arc).b - (d as Arc).a);
const arcDashGap = (d: object) => ((d as Arc).kind === 'plan' ? 0.012 : 2);
const arcDashInitialGap = (d: object) => ((d as Arc).kind === 'plan' ? 0 : 1 - (d as Arc).b);
const arcColor = (d: object) => {
  const arc = d as Arc;
  if (arc.kind === 'plan') return 'rgba(232, 238, 248, 0.34)';
  if (arc.done) return ['rgba(255, 180, 94, 0.45)', 'rgba(94, 242, 214, 0.8)'];
  // (in steps of 1/64, the arc's resolution, so its colours are rebuilt only as the plane moves on)
  const head = Math.max(1 / 64, Math.ceil(arc.b * 64) / 64);
  return (t: number) => {
    const k = Math.min(1, t / head);
    const alpha = t > head ? 0 : 0.12 + 0.88 * k ** 1.8;
    return `rgba(255, ${Math.round(180 + 52 * k ** 3)}, ${Math.round(94 + 112 * k ** 3)}, ${alpha.toFixed(3)})`;
  };
};

// The rings: Kansas City's teal pulse, an amber one where the plane is (or the selected role is),
// and one wider burst as the plane touches down.
const ringColor = (d: object) => {
  const p = d as Pulse;
  if (p.unseen) return UNSEEN;
  if (p.burst) return (t: number) => `rgba(255, 222, 176, ${((1 - t) ** 1.3).toFixed(3)})`;
  return (t: number) => (p.warm ? `rgba(255, 180, 94, ${1 - t})` : `rgba(94, 242, 214, ${1 - t})`);
};
const ringMaxRadius = (d: object) => ((d as Pulse).burst ? 5.2 : 3.4);
const ringSpeed = (d: object) => ((d as Pulse).burst ? 3.4 : 2.2);
const ringPeriod = (d: object) => ((d as Pulse).burst ? 0 : 1100); // 0: once

export default function Earth({ section, role, glyphs }: { section: number; role: Role['id']; glyphs: Glyphs }) {
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLParagraphElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ w: 0, h: 0, narrow: false, bare: false, covered: false, rem: 1, u: 1, from: 0, clip: 0, hero: { x: 0, y: 0, r: 0 } });
  const [sharp, setSharp] = useState(1);
  const most = useRef(UHD); // the pixels this computer can draw in good time
  const [live, setLive] = useState(false);
  const [frame, setFrame] = useState(0);
  const still = useMemo(prefersReducedMotion, []);

  // the stack in orbit and the plane: the objects stay the same as they travel, so their elements are kept
  const sats = useMemo<Sat[]>(
    () => orbit.map(({ name }, k) => ({ kind: 'sat', id: name, name, glyph: glyphs.orbit[name], ...onOrbit((360 / orbit.length) * k) })),
    [glyphs],
  );
  const plane = useMemo<Plane>(() => ({ kind: 'plane', id: 'plane', glyph: glyphs.plane, lat: places[FIRST.place].lat, lng: places[FIRST.place].lng, alt: 0.004 }), [glyphs]);
  const spots = useMemo<Spot[]>(
    () => PLACE_IDS.map((id) => ({ kind: 'place', id, name: places[id].name, sub: places[id].sub, glyph: glyphs.places[id], lat: places[id].lat, lng: places[id].lng })),
    [glyphs],
  );
  const markers = useMemo<Marker[]>(() => [...sats, ...spots, plane], [sats, spots, plane, frame]); // eslint-disable-line react-hooks/exhaustive-deps
  const spin = useRef(0);

  const view = size.bare && section < 2 ? 3 : Math.min(section, 2);
  const end = section === 3; // the last screen
  const pose = useMemo(() => poseFor(view, role, size, end), [view, role, size, end]);
  const poseNow = useRef(pose);
  poseNow.current = pose;
  const sizeNow = useRef(size);
  sizeNow.current = size;
  // where the last screens cover the globe (globals.css), it holds still and draws nothing, but for the
  // foot of the page, which it shows through
  const [foot, setFoot] = useState(false);
  useEffect(() => {
    const el = document.querySelector('.foot');
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setFoot(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const asleep = view === 2 && !foot && size.covered;

  // ---- the flight: what is flown, how far along it is, and what the flight card says
  const plan = useMemo(() => planFor(view === 1 ? role : 'tour'), [view === 1 ? role : 'tour']); // eslint-disable-line react-hooks/exhaustive-deps
  const flight = useRef<Flight>({ plan, leg: 0, phase: 'board', since: 0, wait: 0 });
  const progress = useRef(0); // the move in hand, 0 to 1 (the camera follows it on screen 2)
  const [status, setStatus] = useState<Status>('Boarding');
  const statusNow = useRef<Status>('Boarding');
  const [landed, setLanded] = useState<PlaceId | null>(null);
  const [burst, setBurst] = useState<Pulse | null>(null);
  const firstFlight = useRef(true);
  // (declared before the camera's effect, which reads `progress` once this has reset it)
  useEffect(() => {
    if (!live) return;
    const now = performance.now();
    const wait = firstFlight.current ? 1600 : plan.loop ? TURN_MS * 0.6 : TURN_MS + 350;
    firstFlight.current = false;
    // with reduced motion, the plane is simply where the route ends
    flight.current = still ? { plan, leg: Math.max(0, plan.legs.length - 1), phase: 'arrived', since: now, wait: 0 } : { plan, leg: 0, phase: 'board', since: now, wait };
    progress.current = still && plan.legs.length ? 1 : 0;
    setLanded(null);
  }, [plan, live, still]);
  // a burst rings out once; it is let go soon after, so it doesn't ring again when the rings return
  useEffect(() => {
    if (!burst) return undefined;
    const done = setTimeout(() => setBurst(null), 2400);
    return () => clearTimeout(done);
  }, [burst]);

  const move = useMemo<Move | null>(() => {
    const k = Math.max(0, LINKS.findIndex((l) => l.role === role));
    return LINKS[k] ? { ...LINKS[k], index: k + 1, of: LINKS.length } : null;
  }, [role]);
  const origin = !LINKS.some((l) => l.role === role);
  // where the page scrolls freely, the flight card goes before the next screen comes up over it
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    const next = document.querySelector('#experience + [data-page]');
    if (!next) return undefined;
    const io = new IntersectionObserver(([e]) => setCovered(e.isIntersecting), { rootMargin: '0px 0px -40px 0px' });
    io.observe(next);
    return () => io.disconnect();
  }, []);
  const planeSvg = useMemo(() => svgOf(glyphs.plane), [glyphs]);
  const roleSvg = useMemo(() => svgOf(glyphs.places[roleOf(role).place]), [glyphs, role]);

  // ---- what the layers show on this screen
  const active = view === 1 ? roleOf(role).place : null;
  const pathColor = useCallback(() => (view === 0 ? 'rgba(94, 242, 214, 0.38)' : UNSEEN), [view]);
  const routes = useMemo<Arc[]>(() => LINKS.map((l) => ({ kind: 'plan', from: l.from, to: l.to, a: 0, b: 1, done: false })), []);
  const trails = useMemo<Arc[]>(() => LINKS.map((l) => ({ kind: 'trail', from: l.from, to: l.to, a: 0, b: 0, done: false })), []);
  // (the trails change in place as the plane flies; this key says when the arcs need drawing again)
  const flown = trails.map((t) => `${t.a.toFixed(3)}:${t.b.toFixed(3)}:${+t.done}`).join('|');
  const arcs = useMemo(() => [...routes, ...trails.filter((t) => t.b - t.a > 0.002)], [routes, trails, flown]); // eslint-disable-line react-hooks/exhaustive-deps
  const arcPaint = useCallback(
    (d: object) => {
      const k = LINKS.findIndex((l) => l.from === (d as Arc).from && l.to === (d as Arc).to);
      return view === 1 || (view === 0 && plan.legs.includes(k)) ? arcColor(d) : UNSEEN;
    },
    [view, plan],
  );
  const pulses = useMemo(() => {
    if (still || view > 1) return [UNSEEN_PULSE];
    const out: Pulse[] = [PULSE.kc];
    for (const id of new Set([active, landed])) if (id && id !== 'kc') out.push(PULSE[id]);
    if (burst) out.push(burst);
    return out;
  }, [active, landed, burst, view, still]);

  // which labels show (globals.css): the logos on the first view, with Kansas City; every place on the
  // second, the selected one lit; none on the bare globe
  const start = view === 1 && !origin && move ? move.from : null; // where the selected role's move set out
  const shown = useRef({ view, active, start, landed });
  shown.current = { view, active, start, landed };

  // where the plane is on the canvas this frame, and its tag's width (null while out of sight)
  const planeAt = useRef<{ x: number; y: number; tw: number } | null>(null);
  // the room each logo and the plane took up when last in view, with their names: they keep it while they
  // fade out, so no other name moves in on top of them
  const room = useRef(new Map<HTMLElement, { at: number; boxes: Box[] }>());

  // Every label finds a free spot: the places first, then the logos nearest the camera. Each tries
  // the side away from the globe, the other side, above and below, and failing all four shows only
  // its mark.
  const els = useRef({ sats: new Map<string, Labelled>(), spots: new Map<string, Labelled>(), plane: null as HTMLElement | null });
  const placeLabels = useCallback(() => {
    const g = globe.current;
    const s = poseNow.current.view;
    if (!g || s > 1) return;
    const { w, narrow, rem, u, from, clip } = sizeNow.current;
    // the part of the screen that is not under the text: right of it on the first screen, left of it
    // on the second, and the whole width on a phone, where the text is below
    const [minX, maxX] = narrow ? [6, w - 6] : s === 0 ? [from + 10 * rem, w - 8 * rem] : [8 * rem, clip - 8 * rem];
    const cam = g.camera().position;
    const taken: Box[] = [[0, 0, w, (narrow ? 62 : 68) * rem]]; // (the header)
    const clear = (boxes: Box[], [l, t, r, b]: Box, skip: Box[] = []) => boxes.every((o) => skip.includes(o) || r < o[0] || l > o[2] || b < o[1] || t > o[3]);
    const free = (it: Box, ...skip: Box[]) => it[0] >= minX && it[2] <= maxX && clear(taken, it, skip);
    const now = performance.now();
    const fading = (gone: HTMLElement) => {
      const was = room.current.get(gone);
      if (was && now - was.at < FADE_MS) taken.push(...was.boxes);
    };
    const markBox = (x: number, y: number, half: number) => [x - half, y - half, x + half, y + half];
    const labelBox = (x: number, y: number, lw: number, lh: number, side: Side, gap: number) =>
      ({
        right: [x + gap, y - lh / 2, x + gap + lw, y + lh / 2],
        left: [x - gap - lw, y - lh / 2, x - gap, y + lh / 2],
        above: [x - lw / 2, y - gap - lh, x + lw / 2, y - gap],
        below: [x - lw / 2, y + gap, x + lw / 2, y + gap + lh],
      })[side];
    type Item = { el: Labelled; x: number; y: number; mark: Box };
    const place = (item: Item, lh: number, gap: number, sides: Side[], paths: Box[] = [], lift = 0) => {
      const lw = widthOf(item.el);
      const at = (side: Side) => labelBox(item.x, side === 'above' ? item.y - lift : item.y, lw, lh, side, gap);
      const side = sides.find((option) => free(at(option), item.mark) && clear(paths, at(option)));
      item.el.toggleAttribute('data-quiet', !side);
      if (!side) return [];
      item.el.dataset.side = side;
      taken.push(at(side));
      return [at(side)];
    };

    // The places: each dot, then each badge on its stem, the selected place's first and then those
    // with the most neighbours, so in a cluster the middle one stands upright and the others lean
    // out to either side. A leaning badge stands up again once there is room to spare, and keeps
    // the way it leans till then, so the badges hold still as the globe turns.
    const badge = (s === 1 && w >= 900 ? 28 : w < 900 ? 22 : 24) * u; // globals.css: .spot --badge
    const reach = badge / 2 + STEM * u;
    const grounds: { id: string; el: Labelled; x: number; y: number; dot: Box }[] = [];
    for (const [id, spot] of els.current.spots) {
      spot.toggleAttribute('data-active', id === shown.current.active);
      spot.toggleAttribute('data-landed', id === shown.current.landed);
      const out = s === 0 && !PINNED.has(id);
      spot.toggleAttribute('data-out', out);
      if (out || spot.hasAttribute('data-hidden')) continue;
      const { lat, lng } = places[id as PlaceId];
      const { x, y } = g.getScreenCoords(lat, lng, 0.005);
      const dot = markBox(x, y, 4 * u);
      taken.push(dot);
      grounds.push({ id, el: spot, x, y, dot });
    }
    const near = (a: (typeof grounds)[number]) => grounds.filter((b) => b !== a && Math.hypot(b.x - a.x, b.y - a.y) < reach * 2.6);
    const rank = (a: (typeof grounds)[number]) => (a.id === shown.current.active ? 100 : 0) + near(a).length;
    const spots: Item[] = [];
    for (const ground of [...grounds].sort((a, b) => rank(b) - rank(a))) {
      const others = near(ground);
      const away = others.length && others.reduce((sum, o) => sum + o.x, 0) / others.length > ground.x ? 'left' : 'right';
      const badgeAt = (deg: number) => markBox(ground.x + Math.cos(deg * RAD) * reach, ground.y + Math.sin(deg * RAD) * reach, badge / 2 + 2 * u);
      const was = Number(ground.el.dataset.lean ?? -90);
      const roomy = free(markBox(ground.x, ground.y - reach, badge / 2 + 8 * u), ground.dot);
      const lean = roomy ? -90 : ([was, ...LEANS[away]].find((deg) => free(badgeAt(deg))) ?? -90);
      if (String(lean) !== ground.el.dataset.lean) {
        ground.el.dataset.lean = String(lean);
        ground.el.style.setProperty('--lean', lean + 'deg');
      }
      const mark = badgeAt(lean);
      taken.push(mark);
      const [bx, by] = [ground.x + Math.cos(lean * RAD) * reach, ground.y + Math.sin(lean * RAD) * reach];
      if (ground.id === 'kc' || s === 1) spots.push({ el: ground.el, x: bx, y: by, mark });
    }
    // (the places' names keep half a plane clear of the paths flown on this screen, so it never flies over one)
    const paths = flight.current.plan.legs.flatMap((leg) =>
      PATHS[leg].getPoints(10).map((v) => {
        const { lat, lng, alt } = geo(v);
        const { x, y } = g.getScreenCoords(lat, lng, alt);
        return markBox(x, y, 14 * u);
      }),
    );
    const satsOn: (Item & { facing: number })[] = [];
    if (s === 0) {
      for (const sat of sats) {
        const satEl = els.current.sats.get(sat.id);
        if (!satEl) continue;
        if (satEl.hasAttribute('data-hidden')) {
          fading(satEl);
          continue;
        }
        const q = g.getCoords(sat.lat, sat.lng, ORBIT.alt);
        const facing = (q.x * cam.x + q.y * cam.y + q.z * cam.z) / (Math.hypot(q.x, q.y, q.z) * cam.length());
        // the logos shrink a little as they round the far side
        satEl.style.setProperty('--depth', (0.74 + 0.28 * Math.max(0, facing)).toFixed(3));
        const { x, y } = g.getScreenCoords(sat.lat, sat.lng, ORBIT.alt);
        // a logo fades out where it would run under the text or off the side of the screen
        const out = x < minX + 14 * u || x > maxX - 12 * u;
        satEl.toggleAttribute('data-out', out);
        if (out) {
          fading(satEl);
          continue;
        }
        const mark = markBox(x, y, 15 * u);
        taken.push(mark);
        satsOn.push({ el: satEl, x, y, mark, facing });
      }
    }
    // the selected place's label first, then where its move set out from, then the rest
    const first = (item: Item) => (item.el.dataset.id === shown.current.active ? 2 : item.el.dataset.id === shown.current.start ? 1 : 0);
    spots.sort((a, b) => first(b) - first(a));
    spots.forEach((spot) => place(spot, 34 * u, badge / 2 + 6 * u, ['right', 'left', 'above', 'below'], paths, 6 * u)); // (globals.css: .spot --gap)
    // The plane's tag goes under it, or over it where a place's name is in the way; the logos' names
    // then keep clear of both (the places hold still, so they don't move for the plane). It keeps the
    // side it is on while it fits there, and may cross a dot, so it doesn't come and go in the air. On
    // the experience screen's wide layout the flight card says it all, so there is no tag.
    const at = planeAt.current;
    const planeEl = els.current.plane;
    if (at && planeEl) {
      const mark = markBox(at.x, at.y, 14 * u);
      taken.push(mark);
      // (parked on the experience screen, the place's own label says where it is)
      const tagged = !(s === 1 && (w >= 900 || planeEl.dataset.phase !== 'fly'));
      const gap = 17 * u; // globals.css: .plane --gap
      const sides: Side[] = planeEl.dataset.phase === 'fly' ? ['below', 'above'] : ['below', 'above', 'right', 'left'];
      if (!planeEl.hasAttribute('data-quiet')) sides.sort((a, b) => Number(b === planeEl.dataset.side) - Number(a === planeEl.dataset.side));
      const dots = grounds.map((ground) => ground.dot);
      const side = tagged ? sides.find((option) => free(labelBox(at.x, at.y, at.tw, 22 * u, option, gap), mark, ...dots)) : undefined;
      planeEl.toggleAttribute('data-quiet', !side);
      const name = side ? [labelBox(at.x, at.y, at.tw, 22 * u, side, gap)] : [];
      if (side) planeEl.dataset.side = side;
      taken.push(...name);
      room.current.set(planeEl, { at: now, boxes: [mark, ...name] });
    } else if (planeEl) fading(planeEl);
    if (s === 0) {
      const gap = (w < 900 ? 19 : 21) * u; // half a badge and a little (globals.css: .sat --gap)
      satsOn.sort((a, b) => b.facing - a.facing);
      satsOn.forEach((sat) => {
        const out: Side = sat.x < w / 2 ? 'left' : 'right';
        const name = place(sat, 22 * u, gap, [out, out === 'left' ? 'right' : 'left', 'above', 'below']);
        room.current.set(sat.el, { at: now, boxes: [sat.mark, ...name] });
      });
    }
  }, [sats]);

  // The plane, a frame at a time. It boards at the start of a move, takes off and climbs, cruises,
  // slows on the way down and touches down (with a burst of light where it lands), turned to its
  // heading all the while and larger at the top of its climb. On the tour it waits at each stop,
  // parks at the end, then the trails wipe away and it starts again; on the experience screen it
  // stays where it landed.
  const tag = useRef({ text: '', width: 0 });
  const fly = useCallback(
    (now: number) => {
      const g = globe.current;
      if (!g || !LINKS.length) return;
      const f = flight.current;
      const { legs, loop } = f.plan;
      const airtime = () => flyMs(loop, LINKS[legs[f.leg] ?? 0].miles);
      const land = (to: PlaceId) => {
        setLanded(to);
        if (shown.current.view < 2) setBurst({ ...places[to], warm: true, burst: true });
      };
      // (after a long while out of sight, the tour starts over rather than catching up)
      if (legs.length && now - f.since > 20000 && (loop || f.phase !== 'arrived')) Object.assign(f, { leg: 0, phase: 'board', since: now, wait: 400 });
      const enter = (phase: Phase, after: number) => {
        f.phase = phase;
        f.since += after;
      };
      while (legs.length && !still) {
        const t = now - f.since;
        const last = f.leg >= legs.length - 1;
        if (f.phase === 'board' && t >= f.wait) {
          enter('fly', f.wait);
          setLanded(null);
        } else if (f.phase === 'fly' && t >= airtime()) {
          enter('arrived', airtime());
          land(LINKS[legs[f.leg]].to);
        } else if (f.phase === 'arrived' && !last && t >= HOLD_MS) {
          f.leg += 1;
          enter('fly', HOLD_MS);
          setLanded(null);
        } else if (f.phase === 'arrived' && last && loop && t >= PARK_MS) {
          enter('away', PARK_MS);
        } else if (f.phase === 'away' && t >= AWAY_MS) {
          f.leg = 0;
          f.wait = 1800; // a moment where it all started, before the first move
          enter('board', AWAY_MS);
        } else break;
      }

      const k = legs.length ? legs[f.leg] : 0;
      const l = LINKS[k];
      const t = now - f.since;
      const s = !legs.length ? 0 : f.phase === 'fly' ? cruise(t / airtime()) : f.phase === 'board' ? 0 : 1;
      progress.current = s;

      // the flown part of each move
      const wipe = f.phase === 'away' ? easeInOutSine(t / AWAY_MS) : 0;
      trails.forEach((trail, i) => {
        const at = legs.indexOf(i);
        trail.done = i < f.plan.before || (at >= 0 && at < f.leg);
        trail.b = trail.done ? 1 : at >= 0 && at === f.leg ? s : 0;
        trail.a = trail.b ? wipe : 0;
      });

      // what a flight board would say, and the card's progress
      const next: Status = !legs.length ? 'Origin' : f.phase === 'board' ? 'Boarding' : f.phase === 'fly' ? (s < 0.12 ? 'Departed' : s > 0.82 ? 'Landing' : 'En route') : 'Arrived';
      if (next !== statusNow.current) {
        statusNow.current = next;
        setStatus(next);
      }
      const c = card.current;
      if (c && !loop) {
        c.style.setProperty('--p', s.toFixed(4));
        const miles = c.querySelector('[data-miles]');
        const text = legs.length ? milesText(s < 1 ? Math.round((s * l.miles) / 10) * 10 : l.miles, l.miles) : `${grouped(l.miles)} mi to ${places[l.to].code}`;
        if (miles && miles.textContent !== text) miles.textContent = text;
      }

      // the plane on its path (its curve measured by length, so it moves at the speed it should)
      const path = PATHS[k];
      const point = (u: number) => geo(path.getPointAt(Math.min(1, Math.max(0, u))));
      const here = point(s);
      Object.assign(plane, { lat: here.lat, lng: here.lng, alt: Math.max(0.004, here.alt) });
      const el = els.current.plane;
      if (!el) return;
      const u = Math.min(s, 0.994);
      const [a, b] = [point(u), point(u + 0.006)].map((q) => g.getScreenCoords(q.lat, q.lng, q.alt));
      el.style.setProperty('--heading', (Math.atan2(b.y - a.y, b.x - a.x) / RAD + 90).toFixed(1) + 'deg');
      el.style.setProperty('--lift', (f.phase === 'fly' ? 0.62 + 0.5 * Math.sin(Math.PI * s) : 0.62).toFixed(3));
      const phase = legs.length ? f.phase : 'board';
      if (el.dataset.phase !== phase) el.dataset.phase = phase;
      // it slips out of sight for a moment when it's sent to a new route's start, and stays out of it
      // on a tour with nowhere to go
      const gone = f.phase === 'away' || (f.phase === 'board' && t < 380 && !still) || (loop && !legs.length);
      el.toggleAttribute('data-gone', gone);
      // its tag: the move and its year in the air, the new role on the ground (and, before the first
      // move, where it all started)
      const span = el.querySelector('span')!;
      const text = !legs.length || (loop && f.leg === 0 && f.phase === 'board')
        ? SET_OUT
        : f.phase === 'arrived' || f.phase === 'away'
          ? `${places[l.to].code} · Joined ${roleOf(l.role).org}`
          : `${places[l.from].code} → ${places[l.to].code} · ${l.year}`;
      if (tag.current.text !== text) {
        span.textContent = text;
        tag.current = { text, width: 0 };
      }
      if (!tag.current.width) {
        // (measured with the tag showing; it may be hidden for want of room)
        const quiet = el.hasAttribute('data-quiet');
        el.removeAttribute('data-quiet');
        tag.current.width = span.offsetWidth;
        el.toggleAttribute('data-quiet', quiet);
      }
      const on = !el.hasAttribute('data-hidden') && !el.hasAttribute('data-gone') && shown.current.view < 2;
      const xy = g.getScreenCoords(plane.lat, plane.lng, plane.alt);
      planeAt.current = on ? { x: xy.x, y: xy.y, tw: tag.current.width || 120 * sizeNow.current.u } : null;
    },
    [plane, still, trails],
  );

  // The camera between screen changes: on the first screen it sways a few degrees either way, so the
  // route stays in view; on the second it follows the plane along the move.
  const settled = useRef<number | null>(null);
  const looked = useRef<LatLng>({ lat: NaN, lng: NaN });
  const lookAt = useCallback(
    (now: number): LatLng => {
      const p = poseNow.current;
      if (p.track) return p.track(progress.current);
      if (still || p.view === 2 || settled.current === null) return p;
      const t = (now - settled.current) / 1000;
      return { lat: p.lat + 1.2 * Math.sin((2 * Math.PI * t) / 52), lng: p.lng + 4 * Math.sin((2 * Math.PI * t) / 36) };
    },
    [still],
  );
  const aim = useCallback(
    (now: number) => {
      const g = globe.current;
      const p = poseNow.current;
      if (!g || still || settled.current === null || p.view === 2) return;
      const look = lookAt(now);
      if (Math.abs(look.lat - looked.current.lat) < 1e-4 && Math.abs(look.lng - looked.current.lng) < 1e-4) return;
      looked.current = look;
      g.pointOfView({ lat: look.lat, lng: look.lng, altitude: p.altitude }, 0);
    },
    [still, lookAt],
  );

  const htmlElement = useCallback((d: object) => {
    const m = d as Marker;
    const el = makeMarker(m);
    if (m.kind === 'plane') els.current.plane = el;
    else els.current[m.kind === 'sat' ? 'sats' : 'spots'].set(m.id, el);
    return el;
  }, []);
  // label widths change once the web fonts arrive, and with the size of the marks
  const remeasure = useCallback(() => {
    for (const map of [els.current.sats, els.current.spots]) map.forEach((el) => delete el.widths);
    tag.current.width = 0;
  }, []);
  useEffect(() => {
    document.fonts?.ready.then(() => {
      remeasure();
      placeLabels();
    });
  }, [placeLabels, remeasure]);

  const [material, air] = useMemo(() => [nightSide(), makeAir()], []);
  useEffect(
    () => () => {
      material.dispose();
      air.geometry.dispose();
      air.material.dispose();
    },
    [material, air],
  );

  // Fill the screen, and note where the text columns are and where the still picture has the globe.
  // (Zooming the browser changes the window's size in the page's pixels, so it comes through here too.)
  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const rect = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
    const { width: w, height: h } = el.getBoundingClientRect();
    const poster = rect('.earth__poster');
    const hero = poster
      ? { x: poster.left + poster.width / 2 - w / 2, y: poster.top + poster.height / 2 - h / 2, r: poster.width / 2 / POSTER }
      : { x: 0, y: 0, r: h / 3 };
    const rem = pageScale();
    const next: Size = {
      w,
      h,
      narrow: window.matchMedia(NARROW).matches,
      bare: window.matchMedia(COMPACT).matches,
      covered: window.matchMedia(COVERED).matches,
      rem,
      u: rem * clamp(hero.r / rem / FULL_MARKS, 0.6, 1),
      from: Math.round(rect('.profile')?.right ?? 0),
      clip: Math.round(rect('.experience')?.left ?? 0),
      hero,
    };
    const set = () => {
      setSize((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
      setSharp(sharpness(w, h, most.current));
    };
    // (the globe takes its new place in the same frame as the text)
    if (globe.current) flushSync(set);
    else set();
  }, []);
  // The canvas's pixels also change when the window moves to another screen, as two fingers zoom into the
  // page (once they rest: a new canvas on every step of it would stutter), and where there are too many.
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    ro.observe(box.current!);
    let screen: MediaQueryList;
    const moved = () => {
      watch();
      measure();
    };
    const watch = () => {
      screen?.removeEventListener('change', moved);
      screen = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      screen.addEventListener('change', moved);
    };
    watch();
    let rest: ReturnType<typeof setTimeout>;
    const pinch = () => {
      clearTimeout(rest);
      rest = setTimeout(measure, 250);
    };
    window.visualViewport?.addEventListener('resize', pinch);
    return () => {
      ro.disconnect();
      clearTimeout(rest);
      screen.removeEventListener('change', moved);
      window.visualViewport?.removeEventListener('resize', pinch);
    };
  }, [measure]);

  // The library sizes its layers a frame or two after the page has its new size. Till then its last picture,
  // marks and all, is stretched over the window: on a zoom of the browser, that is just where it was.
  const given = useRef(new Map<string, number>()); // the marks' pixel (Size.u) at each size it has been given
  const measured = useRef(0); // and the one at which the labels were last measured
  const fit = useCallback(() => {
    const layers = globe.current?.renderer().domElement.parentElement;
    if (!box.current || !layers) return false;
    const { w, h, rem, u } = sizeNow.current;
    const [lw, lh] = [parseFloat(layers.style.width) || w, parseFloat(layers.style.height) || h];
    const late = Math.abs(w / lw - 1) > 0.001 || Math.abs(h / lh - 1) > 0.001;
    const stretch = late ? `scale(${w / lw}, ${h / lh})` : '';
    if (layers.style.transform !== stretch) layers.style.transform = stretch;
    const key = (a: number, b: number) => `${Math.round(a)} ${Math.round(b)}`;
    if (!late) given.current.clear();
    given.current.set(key(w, h), u);
    const marks = ((given.current.get(key(lw, lh)) ?? u) / rem).toFixed(3);
    if (box.current.style.getPropertyValue('--marks') !== marks) box.current.style.setProperty('--marks', marks);
    if (!late && measured.current !== u) {
      measured.current = u;
      remeasure();
    }
    return late;
  }, [remeasure]);

  // A readout of where the camera points, like an instrument.
  const onZoom = useCallback(({ lat, lng }: { lat: number; lng: number }) => {
    if (!hud.current) return;
    const ns = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
    const ew = `${Math.abs(lng).toFixed(2)}°${lng >= 0 ? 'E' : 'W'}`;
    hud.current.textContent = `${ns}  ${ew}`;
  }, []);

  // The canvas shows a window onto a larger frame: sliding the window is how the globe moves about the
  // screen, half out of view if need be.
  const glide = useRef({ from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, start: 0, ms: 0 });
  const slide = useCallback((now: number) => {
    const { w, h } = sizeNow.current;
    const g = globe.current;
    if (!g || !w) return;
    const { from, to, start, ms } = glide.current;
    const k = ms ? easeInOutCubic(clamp((now - start) / ms, 0, 1)) : 1;
    const [x, y] = [from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k];
    (g.camera() as PerspectiveCamera).setViewOffset(w, VIEW * h, -x, ((VIEW - 1) / 2) * h - y, w, h);
    return { x, y };
  }, []);

  // The camera: no pointer input.
  const ready = useCallback(() => {
    const g = globe.current!;
    // the controls stay on, since they drive the slow turn (and the readout), but take no input
    const controls = g.controls() as unknown as { enableRotate: boolean; enableZoom: boolean; enablePan: boolean; autoRotateSpeed: number };
    controls.enableRotate = false;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotateSpeed = 0.15; // about 0.9° a second
    g.renderer().debug.checkShaderErrors = false; // (the check makes the page wait for the compiler)
    g.scene().add(air);
    // (the globe's own resizing sets the camera's window back for a frame, so it is set right before each)
    g.scene().onBeforeRender = () => void slide(performance.now());
    const { lat, lng, altitude } = poseNow.current;
    g.pointOfView({ lat, lng, altitude }, 0);
    onZoom(g.pointOfView());
    setLive(true);
  }, [onZoom, air, slide]);

  // Move to this screen's view: the camera turns while the globe glides into place. Once there, the
  // horizon turns slowly; the other views' camera moves are aim()'s. When only the window has changed (its
  // size, or the browser's zoom) the globe stays with the text: it is in its new place at once, turned the
  // way it was. So it is where it comes up from behind a screen that covered it.
  const last = useRef<{ pose: Pose; size: Size; asleep: boolean } | null>(null);
  useEffect(() => {
    const g = globe.current;
    if (!live || !g) return;
    const was = last.current;
    last.current = { pose, size, asleep };
    if (asleep) return;
    const instant = still || !was || was.asleep || was.size !== size || was.pose === pose;
    if (was?.pose.view !== pose.view) settled.current = null;
    const controls = g.controls() as unknown as { autoRotate: boolean };
    controls.autoRotate = false;
    const now = performance.now();
    glide.current = { from: slide(now) ?? pose, to: { x: pose.x, y: pose.y }, start: now, ms: instant ? 0 : TURN_MS };
    slide(now);
    fit();
    // (the horizon keeps turning from where it is as it rises)
    const look = pose.view === 2 && was?.pose.view === 2 ? { lat: pose.lat, lng: g.pointOfView().lng } : lookAt(now);
    g.pointOfView({ lat: look.lat, lng: look.lng, altitude: pose.altitude }, instant ? 0 : TURN_MS);
    looked.current = { lat: look.lat, lng: look.lng };
    const settle = setTimeout(
      () => {
        controls.autoRotate = !still && pose.view === 2;
        settled.current ??= performance.now();
        slide(performance.now());
        if (!fit()) placeLabels();
        box.current?.toggleAttribute('data-ready', true); // (in place: the still picture can go)
      },
      instant ? 0 : TURN_MS + 30,
    );
    return () => clearTimeout(settle);
  }, [pose, live, still, asleep, size, placeLabels, slide, fit, lookAt]);

  // The canvas takes its new pixels at once, size and sharpness together, and is drawn again in the same
  // breath, since that wipes it. (On a zoom of the browser it has the pixels it had, and nothing happens.)
  useEffect(() => {
    const g = globe.current;
    if (!live || !g) return;
    const canvas = g.renderer().domElement;
    const { width, height } = canvas;
    g.renderer().setDrawingBufferSize(size.w, size.h, sharp);
    if (canvas.width !== width || canvas.height !== height) g.renderer().render(g.scene(), g.camera());
  }, [live, size.w, size.h, sharp]);

  // The orbit, the flight and the camera, one step per animation frame while the globe is showing.
  // (With reduced motion everything holds still: the logos where they start, the plane landed.)
  useEffect(() => {
    const g = globe.current;
    if (!live || !g) return undefined;
    if (asleep) {
      g.pauseAnimation();
      return () => void g.resumeAnimation();
    }
    let id = 0;
    let last = performance.now();
    let parked = '';
    let count = { from: last + 1500, frames: 0, slow: 0 }; // (after a moment to settle in)
    const step = (now: number) => {
      id = requestAnimationFrame(step);
      const dt = Math.min(0.1, (now - last) / 1000);
      // (a stall starts the count again: the tab was hidden, or the window changed)
      if (now - last > 400) count = { from: now, frames: 0, slow: 0 };
      last = now;
      if (now > count.from) count.frames += 1;
      if (now - count.from > COUNT_MS) {
        const slow = (count.frames * 1000) / (now - count.from) < SLOW ? count.slow + 1 : 0;
        count = { from: now, frames: 0, slow };
        const { width, height } = g.renderer().domElement;
        if (slow > 2 && width * height > LAPTOP) {
          count.slow = 0;
          most.current = Math.max(LAPTOP, 0.6 * width * height);
          measure();
        }
      }
      if (!still) {
        spin.current = (spin.current + (dt * 360) / ORBIT.lap) % 360;
        sats.forEach((sat, k) => Object.assign(sat, onOrbit(spin.current + (360 / sats.length) * k)));
      }
      const late = fit();
      slide(now);
      fly(now);
      aim(now);
      const at = plane.lat.toFixed(3) + plane.lng.toFixed(3);
      if (!still || at !== parked) {
        parked = at;
        setFrame((n) => n + 1);
      }
      if (!late) placeLabels();
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [live, still, asleep, sats, plane, slide, fit, fly, aim, placeLabels, measure]);

  return (
    <>
      <div className="earth__canvas" data-view={view} ref={box}>
        {size.w > 0 && (
          <Globe
            ref={globe}
            width={size.w}
            height={size.h}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="/globe/earth-night-4k.webp"
            bumpImageUrl="/globe/earth-topology.webp"
            globeMaterial={material}
            showAtmosphere={false} // (lib/night.ts has its own)
            showGraticules
            onGlobeReady={ready}
            onZoom={onZoom}
            enablePointerInteraction={false}
            // the orbit
            pathsData={PATH}
            pathPoints="points"
            pathPointLat="lat"
            pathPointLng="lng"
            pathPointAlt={ORBIT.alt}
            pathColor={pathColor}
            pathStroke={1.1 * size.u}
            pathDashLength={0.012}
            pathDashGap={0.008}
            pathDashAnimateTime={still ? 0 : 60000}
            pathTransitionDuration={0}
            // the career, place to place: each move's route, and the part flown (the plane flies
            // these same curves)
            arcsData={arcs}
            arcStartLat={arcStartLat}
            arcStartLng={arcStartLng}
            arcEndLat={arcEndLat}
            arcEndLng={arcEndLng}
            arcColor={arcPaint}
            arcStroke={arcStroke}
            arcAltitudeAutoScale={ARC_SCALE}
            arcDashLength={arcDashLength}
            arcDashGap={arcDashGap}
            arcDashInitialGap={arcDashInitialGap}
            arcDashAnimateTime={0}
            arcsTransitionDuration={0}
            // pulses: home, the selected role's city or where the plane landed, and touchdowns
            ringsData={pulses}
            ringColor={ringColor}
            ringMaxRadius={ringMaxRadius}
            ringPropagationSpeed={ringSpeed}
            ringRepeatPeriod={ringPeriod}
            // the logos, the places and the plane
            htmlElementsData={markers}
            htmlLat="lat"
            htmlLng="lng"
            htmlAltitude={markerAlt}
            htmlElement={htmlElement}
            htmlElementVisibilityModifier={markerVisibility}
            htmlTransitionDuration={0}
          />
        )}
      </div>
      {move && <FlightCard on={view === 1 && !covered} move={move} origin={origin} role={role} status={status} plane={planeSvg} badge={roleSvg} meter={card} />}
      <p className="earth__hud" ref={hud} />
    </>
  );
}

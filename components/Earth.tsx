'use client';

/* The Earth behind all three screens, drawn by react-globe.gl (three.js) with NASA's night-lights
   imagery. It stays fixed while the page scrolls and moves to a new view for each screen:
     1. Profile    the globe on the right, swaying gently, the stack's logos in orbit, each place of
                   the career pinned with a badge for what it was (home, the degree, Notion, Elevance
                   Health) and a plane touring them: St. Louis, San Francisco, Indianapolis;
     2. Experience closer in, the selected role's move framed on the left: the plane boards, flies
                   it once with the camera following, lands and stays, a flight card keeping count;
     3. Skills     a low horizon along the bottom of the screen, the logos still in orbit.
   It takes no pointer input: the page scrolls over it. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import { Color, MeshPhongMaterial } from 'three';
import { orbit, places, roles, type PlaceId, type Role } from '@/lib/content';
import { cart, cruise, flightPath, geo, greatCircle, milesBetween, project, type LatLng } from '@/lib/flight';
import type { Glyph, Glyphs } from '@/lib/icons';
import { prefersReducedMotion } from '@/lib/motion';
import FlightCard, { grouped, milesText, type Move, type Status } from './FlightCard';

const RAD = Math.PI / 180;
const TURN_MS = 1600; // how long the move between screens takes (keep in step with globals.css)

/* The orbit: a ring tilted `tilt`° to the equator, crossing it northbound at `node`° longitude,
   `alt` globe radii up. The stack is spread evenly round it and goes once round in `lap` seconds. */
const ORBIT = { alt: 0.32, tilt: 30, node: -160, lap: 110 };
function onOrbit(theta: number) {
  const t = theta * RAD;
  const i = ORBIT.tilt * RAD;
  const lng = ORBIT.node + Math.atan2(Math.cos(i) * Math.sin(t), Math.cos(t)) / RAD;
  return { lat: Math.asin(Math.sin(i) * Math.sin(t)) / RAD, lng: ((lng + 540) % 360) - 180 };
}
const TRACK = Array.from({ length: 181 }, (_, k) => onOrbit(k * 2));

type Sat = { kind: 'sat'; id: string; name: string; glyph: Glyph; lat: number; lng: number };
type Spot = { kind: 'place'; id: PlaceId; name: string; sub: string; glyph: Glyph; lat: number; lng: number };
type Plane = { kind: 'plane'; id: 'plane'; glyph: Glyph; lat: number; lng: number; alt: number };
type Marker = Sat | Spot | Plane;
type Side = 'right' | 'left' | 'above' | 'below';
type Labelled = HTMLElement & { widths?: { full: number } };
type Box = number[];

/* The career, as moves between the places it happened: Fontbonne to Notion, Notion to Elevance,
   each in the year the new role began. */
type Link = { from: PlaceId; to: PlaceId; role: Role['id']; year: string; miles: number };
const roleOf = (id: Role['id']) => roles.find((r) => r.id === id)!;
const yearOf = (id: Role['id']) => roleOf(id).when.match(/\d{4}/)![0];
const link = (from: PlaceId, to: PlaceId, role: Role['id']): Link => ({ from, to, role, year: yearOf(role), miles: milesBetween(places[from], places[to]) });
const LINKS: Link[] = [link('stl', 'sf', 'notion'), link('sf', 'indy', 'elevance')];
const PLACE_IDS = Object.keys(places) as PlaceId[];
const GRADUATED = roleOf('fontbonne').when.match(/\d{4}/g)!.pop()!;

/* A place's badge stands on a short stem over its dot (leaving the dot for the plane to land on).
   It leans aside where it would cover another: these are the ways it can lean, in degrees from
   pointing right, upright first. */
const STEM = 12; // px, dot to badge (globals.css: .spot --reach)
const LEANS = { left: [-90, -128, -152, -52, -28, 90, 128, 52], right: [-90, -52, -28, -128, -152, 90, 52, 128] };

/* ---- the flights ------------------------------------------------------------------------------ */

const ARC_SCALE = 0.5; // how high an arc rises for its length (arcAltitudeAutoScale)
const FLY_MS = { tour: 4800, move: 5600 }; // one move, wheels up to touchdown
const HOLD_MS = 1500; // on the ground between moves, on the tour
const PARK_MS = 5200; // parked at the end of the tour before it starts again
const AWAY_MS = 900; // the trails wipe away and the plane fades out
const PATHS = LINKS.map((l) => flightPath(places[l.from], places[l.to], ARC_SCALE));

/** What the plane flies: on the first and last screens the whole career, round and round; on the
    experience screen the move into the selected role, once (the moves before it already flown). The
    first role has no move into it: the plane waits where the route starts. */
type Plan = { legs: number[]; loop: boolean; before: number };
function planFor(key: Role['id'] | 'tour'): Plan {
  if (key === 'tour') return { legs: LINKS.map((_, k) => k), loop: true, before: 0 };
  const own = LINKS.findIndex((l) => l.role === key);
  return own >= 0 ? { legs: [own], loop: false, before: own } : { legs: [], loop: false, before: 0 };
}
type Phase = 'board' | 'fly' | 'arrived' | 'away';
type Flight = { plan: Plan; leg: number; phase: Phase; since: number; wait: number };

/** An arc on the globe: a move's planned route (dotted), or the part of it flown so far, from `a` to
    `b` (shares of the way); `done` once it is behind the plane. */
type Arc = { kind: 'plan' | 'trail'; from: PlaceId; to: PlaceId; a: number; b: number; done: boolean };

type Pulse = { lat: number; lng: number; warm?: boolean; burst?: boolean };
// one pulse object per place, so a ring keeps its rhythm while the others come and go
const pulseAt = (id: PlaceId): Pulse => ({ lat: places[id].lat, lng: places[id].lng, warm: id !== 'kc' });
const PULSE: Record<PlaceId, Pulse> = { kc: pulseAt('kc'), stl: pulseAt('stl'), sf: pulseAt('sf'), indy: pulseAt('indy') };

const easeInOutSine = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

/* ---- where the camera looks from, for each screen ---------------------------------------------- */

/** The canvas is this many screens tall (globals.css: it overhangs the screen top and bottom), so
    the globe can rise from below the screen edge without the canvas cutting it off. */
const VIEW = 1.5;
/** The altitude, in globe radii, at which the globe's radius on screen is `r` px, in a canvas `H` px
    tall (the camera sees 25° either side of centre, vertically). */
const altitudeFor = (r: number, H: number) => 1 / Math.sin(Math.atan((r * Math.tan(25 * RAD)) / (H / 2))) - 1;
/** How far south of a route the camera sits, in degrees, so its arc rises up the screen. */
const TILT = 16;

type Pose = { lat: number; lng: number; altitude: number; x: number; y: number; section: number; track?: (s: number) => LatLng };

/** Where the globe sits for a screen: its centre `x`, `y` px from the middle of the screen and its
    radius a share of the screen height, or of the width on a phone so the orbit fits across.
    `clip` is where the text column starts, on the experience screen. */
function poseFor(section: number, role: Role['id'], w: number, H: number, clip: number): Pose {
  const h = H / VIEW; // the screen
  const narrow = w < 900;
  if (section === 2) {
    // a horizon: the top of the globe rises out of the bottom of the screen
    const r = (narrow ? 0.5 : 0.52) * h;
    return { lat: -13, lng: -95, altitude: altitudeFor(r, H), x: 0, y: (narrow ? 0.76 : 0.7) * h + r - h / 2, section };
  }
  if (section === 1) return movePose(role, w, H, clip);
  const r = narrow ? Math.min(0.33 * h, w / 2.4) : 0.33 * h;
  return { lat: 28, lng: -97, altitude: altitudeFor(r, H), x: narrow ? 0 : 0.22 * w, y: narrow ? -0.25 * h : 0.01 * h, section };
}

/** The experience screen: close in on the selected role's move, framed in the space beside the text
    (above it, on a phone). The camera sits south of the route and, as the plane flies, slides along
    with it (`track`, by how far the plane has come), so the move stays in frame from end to end. */
function movePose(role: Role['id'], w: number, H: number, clip: number): Pose {
  const h = H / VIEW;
  const narrow = w < 900;
  const own = LINKS.find((l) => l.role === role);
  const [a, b] = own ? [places[own.from], places[own.to]] : [places.stl, places.stl];
  const { at } = greatCircle(a, b);
  const track = (s: number) => {
    const m = at(0.42 + 0.16 * s);
    return { lat: m.lat - TILT, lng: m.lng };
  };
  // as large as the canvas allows (with room for the atmosphere), a little smaller for a single place
  const r = (narrow ? Math.min(0.8 * w, 0.36 * h) : Math.min(0.44 * w, 0.66 * h)) * (own ? 1 : 0.82);
  const altitude = altitudeFor(r, H);
  // the route as the camera sees it halfway, and where on the screen it should be
  const points = own ? flightPath(a, b, ARC_SCALE).getPoints(16) : [cart(a)];
  const seen = points.map((v) => project(track(0.5), 1 + altitude, H, v));
  const span = (k: 'x' | 'y') => (Math.min(...seen.map((q) => q[k])) + Math.max(...seen.map((q) => q[k]))) / 2;
  const [tx, ty] = narrow ? [0, -0.24 * h] : [(clip || 0.43 * w) / 2 - w / 2, -0.04 * h];
  const look = track(0);
  return { lat: look.lat, lng: look.lng, altitude, x: tx - span('x'), y: ty - span('y'), section: 1, track };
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
  const [size, setSize] = useState({ w: 0, h: 0, clip: 0 });
  const [live, setLive] = useState(false);
  const [frame, setFrame] = useState(0);
  const still = useMemo(prefersReducedMotion, []);

  // the stack in orbit and the plane: the objects stay the same as they travel, so their elements are kept
  const sats = useMemo<Sat[]>(
    () => orbit.map(({ name }, k) => ({ kind: 'sat', id: name, name, glyph: glyphs.orbit[name], ...onOrbit((360 / orbit.length) * k) })),
    [glyphs],
  );
  const plane = useMemo<Plane>(() => ({ kind: 'plane', id: 'plane', glyph: glyphs.plane, lat: places.stl.lat, lng: places.stl.lng, alt: 0.004 }), [glyphs]);
  const spots = useMemo<Spot[]>(
    () => PLACE_IDS.map((id) => ({ kind: 'place', id, name: places[id].name, sub: places[id].sub, glyph: glyphs.places[id], lat: places[id].lat, lng: places[id].lng })),
    [glyphs],
  );
  const markers = useMemo<Marker[]>(() => [...sats, ...spots, plane], [sats, spots, plane, frame]); // eslint-disable-line react-hooks/exhaustive-deps
  const spin = useRef(0);

  const pose = useMemo(() => poseFor(section, role, size.w, size.h, size.clip), [section, role, size]);
  const poseNow = useRef(pose);
  poseNow.current = pose;

  // ---- the flight: what is flown, how far along it is, and what the flight card says
  const plan = useMemo(() => planFor(section === 1 ? role : 'tour'), [section === 1 ? role : 'tour']); // eslint-disable-line react-hooks/exhaustive-deps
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

  const move = useMemo<Move>(() => {
    const k = Math.max(0, LINKS.findIndex((l) => l.role === role));
    const l = LINKS[k];
    return { from: l.from, to: l.to, role: l.role, year: l.year, index: k + 1, of: LINKS.length, miles: l.miles };
  }, [role]);
  const origin = !LINKS.some((l) => l.role === role);
  const planeSvg = useMemo(() => svgOf(glyphs.plane), [glyphs]);
  const roleSvg = useMemo(() => svgOf(glyphs.places[roleOf(role).place]), [glyphs, role]);

  // ---- what the layers show on this screen
  const active = section === 1 ? roleOf(role).place : null;
  const paths = useMemo(() => [{ points: TRACK, section }], [section]);
  const pathColor = useCallback((d: object) => {
    const s = (d as { section: number }).section;
    return s === 0 ? 'rgba(94, 242, 214, 0.38)' : s === 2 ? 'rgba(94, 242, 214, 0.22)' : 'rgba(94, 242, 214, 0)';
  }, []);
  const routes = useMemo<Arc[]>(() => LINKS.map((l) => ({ kind: 'plan', from: l.from, to: l.to, a: 0, b: 1, done: false })), []);
  const trails = useMemo<Arc[]>(() => LINKS.map((l) => ({ kind: 'trail', from: l.from, to: l.to, a: 0, b: 0, done: false })), []);
  // (the trails change in place as the plane flies; this key says when the arcs need drawing again)
  const flown = trails.map((t) => `${t.a.toFixed(3)}:${t.b.toFixed(3)}:${+t.done}`).join('|');
  const arcs = useMemo(
    () => (section === 2 ? [] : [...routes, ...trails.filter((t) => t.b - t.a > 0.002)]),
    [section, routes, trails, flown], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const pulses = useMemo(() => {
    if (still) return [];
    const out: Pulse[] = [PULSE.kc];
    if (section === 2) return out;
    for (const id of new Set([active, landed])) if (id && id !== 'kc') out.push(PULSE[id]);
    if (burst) out.push(burst);
    return out;
  }, [active, landed, burst, section, still]);

  // which labels show (globals.css): the logos on screens 1 and 3, named on the first only;
  // on the ground Kansas City always, the other places on the experience screen, the selected one lit
  const start = section === 1 && !origin ? move.from : null; // where the selected role's move set out
  const shown = useRef({ section, active, start, landed });
  shown.current = { section, active, start, landed };

  // where the plane is on the canvas this frame, and its tag's width (null while out of sight)
  const planeAt = useRef<{ x: number; y: number; tw: number } | null>(null);

  // Every label finds a free spot: the places first, then the logos nearest the camera. Each tries
  // the side away from the globe, the other side, above and below, and failing all four shows only
  // its mark.
  const els = useRef({ sats: new Map<string, Labelled>(), spots: new Map<string, Labelled>(), plane: null as HTMLElement | null });
  const placeLabels = useCallback(() => {
    const g = globe.current;
    const el = box.current;
    if (!g || !el) return;
    const w = el.clientWidth;
    const p = poseNow.current;
    // the part of the canvas that is on screen and not under the text ([data-earth-clip] marks a
    // column the labels keep left of)
    const clip = p.section === 1 && w >= 900 ? document.querySelector('[data-earth-clip]')?.getBoundingClientRect().left : undefined;
    const [minX, maxX] = [-p.x + 8, (clip ?? w) - p.x - 8];
    const s = p.section;
    el.dataset.section = String(shown.current.section);
    const cam = g.camera().position;
    const taken: Box[] = [];
    const free = ([l, t, r, b]: Box, skip?: Box) =>
      l >= minX && r <= maxX && taken.every((o) => o === skip || r < o[0] || l > o[2] || b < o[1] || t > o[3]);
    const markBox = (x: number, y: number, half: number) => [x - half, y - half, x + half, y + half];
    const labelBox = (x: number, y: number, lw: number, lh: number, side: Side, gap: number) =>
      ({
        right: [x + gap, y - lh / 2, x + gap + lw, y + lh / 2],
        left: [x - gap - lw, y - lh / 2, x - gap, y + lh / 2],
        above: [x - lw / 2, y - gap - lh, x + lw / 2, y - gap],
        below: [x - lw / 2, y + gap, x + lw / 2, y + gap + lh],
      })[side];
    type Item = { el: Labelled; x: number; y: number; mark: Box };
    const place = (item: Item, lh: number, gap: number, sides: Side[]) => {
      const lw = widthOf(item.el);
      const side = sides.find((option) => free(labelBox(item.x, item.y, lw, lh, option, gap), item.mark));
      item.el.toggleAttribute('data-quiet', !side);
      if (side) {
        item.el.dataset.side = side;
        taken.push(labelBox(item.x, item.y, lw, lh, side, gap));
      }
    };

    // The places: each dot, then each badge on its stem, the selected place's first and then those
    // with the most neighbours, so in a cluster the middle one stands upright and the others lean
    // out to either side. A leaning badge stands up again once there is room to spare, and keeps
    // the way it leans till then, so the badges hold still as the globe turns.
    const badge = s === 1 && w >= 900 ? 28 : w < 900 ? 22 : 24; // globals.css: .spot --badge
    const reach = badge / 2 + STEM;
    const grounds: { id: string; el: Labelled; x: number; y: number }[] = [];
    for (const [id, spot] of els.current.spots) {
      spot.toggleAttribute('data-active', id === shown.current.active);
      spot.toggleAttribute('data-landed', id === shown.current.landed);
      if (spot.hasAttribute('data-hidden')) continue;
      const { lat, lng } = places[id as PlaceId];
      const { x, y } = g.getScreenCoords(lat, lng, 0.005);
      taken.push(markBox(x, y, 4));
      grounds.push({ id, el: spot, x, y });
    }
    const near = (a: (typeof grounds)[number]) => grounds.filter((b) => b !== a && Math.hypot(b.x - a.x, b.y - a.y) < reach * 2.6);
    const rank = (a: (typeof grounds)[number]) => (a.id === shown.current.active ? 100 : 0) + near(a).length;
    const spots: Item[] = [];
    for (const ground of [...grounds].sort((a, b) => rank(b) - rank(a))) {
      const others = near(ground);
      const away = others.length && others.reduce((sum, o) => sum + o.x, 0) / others.length > ground.x ? 'left' : 'right';
      const badgeAt = (deg: number) => markBox(ground.x + Math.cos(deg * RAD) * reach, ground.y + Math.sin(deg * RAD) * reach, badge / 2 + 2);
      const was = Number(ground.el.dataset.lean ?? -90);
      const roomy = (deg: number) => free(markBox(ground.x + Math.cos(deg * RAD) * reach, ground.y + Math.sin(deg * RAD) * reach, badge / 2 + 8));
      const lean = roomy(-90) ? -90 : ([was, ...LEANS[away]].find((deg) => free(badgeAt(deg))) ?? -90);
      if (String(lean) !== ground.el.dataset.lean) {
        ground.el.dataset.lean = String(lean);
        ground.el.style.setProperty('--lean', lean + 'deg');
      }
      const mark = badgeAt(lean);
      taken.push(mark);
      const [bx, by] = [ground.x + Math.cos(lean * RAD) * reach, ground.y + Math.sin(lean * RAD) * reach];
      if (ground.id === 'kc' || s === 1) spots.push({ el: ground.el, x: bx, y: by, mark });
    }
    const satsOn: (Item & { facing: number })[] = [];
    if (s !== 1) {
      for (const sat of sats) {
        const satEl = els.current.sats.get(sat.id);
        if (!satEl || satEl.hasAttribute('data-hidden')) continue;
        const q = g.getCoords(sat.lat, sat.lng, ORBIT.alt);
        const facing = (q.x * cam.x + q.y * cam.y + q.z * cam.z) / (Math.hypot(q.x, q.y, q.z) * cam.length());
        // the logos shrink a little as they round the far side
        satEl.style.setProperty('--depth', (0.74 + 0.28 * Math.max(0, facing)).toFixed(3));
        const { x, y } = g.getScreenCoords(sat.lat, sat.lng, ORBIT.alt);
        const mark = markBox(x, y, 15);
        taken.push(mark);
        satsOn.push({ el: satEl, x, y, mark, facing });
      }
    }
    // the selected place's label first, then where its move set out from, then the rest
    const first = (item: Item) => (item.el.dataset.id === shown.current.active ? 2 : item.el.dataset.id === shown.current.start ? 1 : 0);
    spots.sort((a, b) => first(b) - first(a));
    spots.forEach((spot) => place(spot, 34, badge / 2 + 6, ['right', 'left', 'above', 'below'])); // (.spot --gap)
    // The plane's tag goes under it, or over it where a place's name is in the way; the logos' names
    // then keep clear of both (the places hold still, so they don't move for the plane). On the
    // experience screen's wide layout the flight card says it all, so there is no tag.
    const at = planeAt.current;
    const planeEl = els.current.plane;
    if (at && planeEl) {
      const mark = markBox(at.x, at.y, 14);
      taken.push(mark);
      // (parked on the experience screen, the place's own label says where it is)
      const tagged = !(s === 1 && (w >= 900 || planeEl.dataset.phase !== 'fly'));
      const gap = 17; // globals.css: .plane --gap
      const side = tagged ? (['below', 'above', 'right', 'left'] as Side[]).find((option) => free(labelBox(at.x, at.y, at.tw, 22, option, gap), mark)) : undefined;
      planeEl.toggleAttribute('data-quiet', !side);
      if (side) {
        planeEl.dataset.side = side;
        taken.push(labelBox(at.x, at.y, at.tw, 22, side, gap));
      }
    }
    if (s === 0) {
      const gap = w < 900 ? 19 : 21; // half a badge and a little (globals.css: .sat --gap)
      satsOn.sort((a, b) => b.facing - a.facing);
      satsOn.forEach((sat) => {
        const out: Side = sat.x < w / 2 ? 'left' : 'right';
        place(sat, 22, gap, [out, out === 'left' ? 'right' : 'left', 'above', 'below']);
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
      if (!g) return;
      const f = flight.current;
      const { legs, loop } = f.plan;
      const flyMs = loop ? FLY_MS.tour : FLY_MS.move;
      const land = (to: PlaceId) => {
        setLanded(to);
        if (shown.current.section !== 2) setBurst({ ...places[to], warm: true, burst: true });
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
        } else if (f.phase === 'fly' && t >= flyMs) {
          enter('arrived', flyMs);
          land(LINKS[legs[f.leg]].to);
        } else if (f.phase === 'arrived' && !last && t >= HOLD_MS) {
          f.leg += 1;
          enter('fly', HOLD_MS);
          setLanded(null);
        } else if (f.phase === 'arrived' && last && loop && t >= PARK_MS) {
          enter('away', PARK_MS);
        } else if (f.phase === 'away' && t >= AWAY_MS) {
          f.leg = 0;
          f.wait = 1800; // the graduate, a moment at St. Louis before the first move
          enter('board', AWAY_MS);
        } else break;
      }

      const k = legs.length ? legs[f.leg] : 0;
      const l = LINKS[k];
      const t = now - f.since;
      const s = !legs.length ? 0 : f.phase === 'fly' ? cruise(t / flyMs) : f.phase === 'board' ? 0 : 1;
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
      // it slips out of sight for a moment when it's sent to a new route's start
      const gone = f.phase === 'away' || (f.phase === 'board' && t < 380 && !still);
      el.toggleAttribute('data-gone', gone);
      // its tag: the move and its year in the air, the new role on the ground (and at St. Louis,
      // before the first move, the graduate)
      const span = el.querySelector('span')!;
      const text = !legs.length || (loop && f.leg === 0 && f.phase === 'board')
        ? `${places.stl.code} · Class of ${GRADUATED}`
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
      const on = !el.hasAttribute('data-hidden') && !el.hasAttribute('data-gone') && shown.current.section !== 2;
      const xy = g.getScreenCoords(plane.lat, plane.lng, plane.alt);
      planeAt.current = on ? { x: xy.x, y: xy.y, tw: tag.current.width || 120 } : null;
    },
    [plane, still, trails],
  );

  // The camera between screen changes: on the first screen it sways a few degrees either way, so the
  // route stays in view; on the second it follows the plane along the move.
  const settled = useRef<number | null>(null);
  const looked = useRef<LatLng>({ lat: NaN, lng: NaN });
  const aim = useCallback(
    (now: number) => {
      const g = globe.current;
      const p = poseNow.current;
      if (!g || still || settled.current === null) return;
      let look: LatLng | null = null;
      if (p.section === 0) {
        const t = (now - settled.current) / 1000;
        look = { lat: p.lat + 1.2 * Math.sin((2 * Math.PI * t) / 52), lng: p.lng + 4 * Math.sin((2 * Math.PI * t) / 36) };
      } else if (p.track) look = p.track(progress.current);
      if (!look || (Math.abs(look.lat - looked.current.lat) < 1e-4 && Math.abs(look.lng - looked.current.lng) < 1e-4)) return;
      looked.current = look;
      g.pointOfView({ lat: look.lat, lng: look.lng, altitude: p.altitude }, 0);
    },
    [still],
  );

  const htmlElement = useCallback((d: object) => {
    const m = d as Marker;
    const el = makeMarker(m);
    if (m.kind === 'plane') els.current.plane = el;
    else els.current[m.kind === 'sat' ? 'sats' : 'spots'].set(m.id, el);
    return el;
  }, []);
  // label widths change once the web fonts arrive
  useEffect(() => {
    document.fonts?.ready.then(() => {
      for (const map of [els.current.sats, els.current.spots]) map.forEach((el) => delete el.widths);
      tag.current.width = 0;
      placeLabels();
    });
  }, [placeLabels]);

  // Night lights with a glint on the water.
  const material = useMemo(() => new MeshPhongMaterial({ specular: new Color('#1d3557'), shininess: 12, bumpScale: 5 }), []);
  useEffect(() => () => material.dispose(), [material]);

  // Fill the screen, and note where the experience screen's text column starts.
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const clip = document.querySelector('[data-earth-clip]')?.getBoundingClientRect().left ?? 0;
      setSize({ w: Math.round(width), h: Math.round(height), clip: Math.round(clip) });
    });
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  // A readout of where the camera points, like an instrument.
  const onZoom = useCallback(({ lat, lng }: { lat: number; lng: number }) => {
    if (!hud.current) return;
    const ns = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
    const ew = `${Math.abs(lng).toFixed(2)}°${lng >= 0 ? 'E' : 'W'}`;
    hud.current.textContent = `${ns}  ${ew}`;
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
    g.renderer().setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const { lat, lng, altitude } = poseNow.current;
    g.pointOfView({ lat, lng, altitude }, 0);
    onZoom(g.pointOfView());
    box.current!.toggleAttribute('data-ready', true);
    setLive(true);
  }, [onZoom]);

  // Move to this screen's view: the camera turns while the canvas glides into place (CSS). Once
  // there, the horizon turns slowly; the other screens' camera moves are aim()'s.
  const first = useRef(true);
  useEffect(() => {
    const g = globe.current;
    const el = box.current;
    if (!live || !g || !el) return;
    const instant = still || first.current;
    first.current = false;
    settled.current = null;
    const controls = g.controls() as unknown as { autoRotate: boolean };
    controls.autoRotate = false;
    el.style.transform = `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0)`;
    const look = pose.track ? pose.track(progress.current) : pose;
    g.pointOfView({ lat: look.lat, lng: look.lng, altitude: pose.altitude }, instant ? 0 : TURN_MS);
    looked.current = { lat: look.lat, lng: look.lng };
    const settle = setTimeout(
      () => {
        controls.autoRotate = !still && pose.section === 2;
        settled.current = performance.now();
        placeLabels();
      },
      instant ? 0 : TURN_MS + 30,
    );
    return () => clearTimeout(settle);
  }, [pose, live, still, placeLabels]);

  // The orbit, the flight and the camera, one step per animation frame while the page is showing.
  // (With reduced motion everything holds still: the logos where they start, the plane landed.)
  useEffect(() => {
    if (!live) return undefined;
    let id = 0;
    let last = performance.now();
    let parked = '';
    const step = (now: number) => {
      id = requestAnimationFrame(step);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!still) {
        spin.current = (spin.current + (dt * 360) / ORBIT.lap) % 360;
        sats.forEach((sat, k) => Object.assign(sat, onOrbit(spin.current + (360 / sats.length) * k)));
      }
      fly(now);
      aim(now);
      const at = plane.lat.toFixed(3) + plane.lng.toFixed(3);
      if (!still || at !== parked) {
        parked = at;
        setFrame((n) => n + 1);
      }
      placeLabels();
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [live, still, sats, plane, fly, aim, placeLabels]);

  return (
    <div className="earth" aria-hidden="true">
      <div className="earth__canvas" ref={box}>
        {size.w > 0 && (
          <Globe
            ref={globe}
            width={size.w}
            height={size.h}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="/globe/earth-night.jpg"
            bumpImageUrl="/globe/earth-topology.png"
            globeMaterial={material}
            showAtmosphere
            atmosphereColor="#4f8dff"
            atmosphereAltitude={0.16}
            showGraticules
            onGlobeReady={ready}
            onZoom={onZoom}
            enablePointerInteraction={false}
            // the orbit
            pathsData={paths}
            pathPoints="points"
            pathPointLat="lat"
            pathPointLng="lng"
            pathPointAlt={ORBIT.alt}
            pathColor={pathColor}
            pathStroke={1.1}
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
            arcColor={arcColor}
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
      <FlightCard on={section === 1} move={move} origin={origin} role={role} status={status} plane={planeSvg} badge={roleSvg} meter={card} />
      <p className="earth__hud" ref={hud} />
    </div>
  );
}

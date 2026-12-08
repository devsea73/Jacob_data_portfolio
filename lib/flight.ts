/* The plane's flights, as geometry and timing: no globe instance needed, so the camera can frame a
   route before the globe has turned to it.
   Positions use three-globe's frame on a globe of radius 1: y towards the North Pole, a place's
   longitude measured as three-globe's polar2Cartesian does. */
import { CubicBezierCurve3, Vector3 } from 'three';

export type LatLng = { lat: number; lng: number };

const RAD = Math.PI / 180;
const EARTH_MILES = 3958.8;
const wrap = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;

/** A point `alt` globe radii above the ground. */
export function cart({ lat, lng }: LatLng, alt = 0) {
  const phi = (90 - lat) * RAD;
  const theta = (90 - lng) * RAD;
  const r = 1 + alt;
  return new Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/** And back: latitude, longitude and altitude (in globe radii) of a point. */
export function geo(v: Vector3) {
  const r = v.length();
  return { lat: 90 - Math.acos(v.y / r) / RAD, lng: wrap(90 - Math.atan2(v.z, v.x) / RAD), alt: r - 1 };
}

/** The angle between two places, in radians, and the place a share `t` of the way along the great
    circle between them (d3-geo's geoDistance and geoInterpolate, which three-globe uses). */
export function greatCircle(a: LatLng, b: LatLng) {
  const [p, q] = [cart(a), cart(b)];
  const angle = p.angleTo(q);
  const at = (t: number): LatLng => {
    if (angle === 0) return a;
    const v = p
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle))
      .add(q.clone().multiplyScalar(Math.sin(t * angle)))
      .divideScalar(Math.sin(angle));
    const { lat, lng } = geo(v);
    return { lat, lng };
  };
  return { angle, at };
}

/** The miles between two places, along the ground. */
export const milesBetween = (a: LatLng, b: LatLng) => greatCircle(a, b).angle * EARTH_MILES;

/** A flight's path: the curve three-globe draws for an arc with `arcAltitudeAutoScale` = `scale`,
    a cubic Bézier from the ground at one end, over control points a quarter and three quarters of
    the way along (half again as high as the arc's set height), to the ground at the other. */
export function flightPath(a: LatLng, b: LatLng, scale: number) {
  const { angle, at } = greatCircle(a, b);
  const control = (angle / 2) * scale * 1.5;
  return new CubicBezierCurve3(cart(a), cart(at(0.25), control), cart(at(0.75), control), cart(b));
}

/** How much of the way a plane has come when a share `u` of its flight time has passed: speeding
    up over the first `up` of the time, cruising, slowing down over the last `down`. */
export function cruise(u: number, up = 0.16, down = 0.24) {
  const t = Math.min(1, Math.max(0, u));
  const v = 1 / (1 - up / 2 - down / 2); // cruising speed, so the whole way takes the whole time
  if (t < up) return (v * t * t) / (2 * up);
  if (t > 1 - down) return 1 - (v * (1 - t) ** 2) / (2 * down);
  return v * (t - up / 2);
}

/** Where a point falls on a canvas `H` px tall, in px from its centre (y down), seen by the globe's
    camera: 50° of vertical field of view, `dist` globe radii from the centre over `look`, aimed at the
    centre with the North Pole up. */
export function project(look: LatLng, dist: number, H: number, point: Vector3) {
  const eye = cart(look).multiplyScalar(dist);
  const ahead = eye.clone().negate().normalize();
  const right = new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize();
  const up = new Vector3().crossVectors(right, ahead);
  const v = point.clone().sub(eye);
  const depth = v.dot(ahead);
  const focal = H / 2 / Math.tan(25 * RAD);
  return { x: (v.dot(right) / depth) * focal, y: (-v.dot(up) / depth) * focal };
}

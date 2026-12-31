/**
 * The aeroplane's fly-over of the painted map as pure rules (unit-tested): the map's geometry in map
 * pixels (the tall map upright, the wide map sideways), the arc the plane flies from one place to
 * another, the panels that must be in, and the camera, plane and effects at each moment of the flight.
 * Map pixels are the painted map's own; the camera turns them into screen px with a scale.
 */

import {
  MAP_ART,
  MAP_ART_WIDE,
  MAP_PLACES,
  MAP_PLACES_WIDE,
  type MapPlace,
} from '../../../entities/world/mapPlaces.data';
import { jetTilt } from './jetTilt';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (k: number): number => k * k * (3 - 2 * k);

/** The map being flown over. */
export interface MapGeo {
  readonly wide: boolean;
  readonly w: number;
  readonly h: number;
  /** Each panel's start and length along the map's long side. */
  readonly panels: readonly { readonly from: number; readonly len: number }[];
  readonly places: readonly MapPlace[];
}

/** The tall map (an upright screen) or the wide one (a sideways screen). */
export function mapGeo(wide: boolean): MapGeo {
  const art = wide ? MAP_ART_WIDE : MAP_ART;
  let at = 0;
  const panels = art.slices.map((len) => {
    const p = { from: at, len };
    at += len;
    return p;
  });
  return { wide, w: art.width, h: art.height, panels, places: wide ? MAP_PLACES_WIDE : MAP_PLACES };
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** A place's position in map pixels, or null if it is not on the map. */
export function placePx(g: MapGeo, id: string): Pt | null {
  const p = g.places.find((q) => q.id === id);
  return p ? { x: p.x * g.w, y: p.y * g.h } : null;
}

/** The most the arc bows, as a share of the map's short side: on a long hop a fifth of the length would carry the plane off the painting and off the screen. */
const BOW_MAX = 0.14;

/** The arc from `a` to `b`: a curve bowed sideways by a fifth of its length (never more than `BOW_MAX`), toward the map's middle. */
export function arcAt(g: MapGeo, a: Pt, b: Pt, t: number): Pt {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = len > 0 ? -dy / len : 0;
  const ny = len > 0 ? dx / len : 0;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  // Bow toward the map's centre across its short side (so the arc stays on the painting).
  const toward = g.wide ? (my < g.h / 2 ? ny : -ny) : mx < g.w / 2 ? nx : -nx;
  const sign = (g.wide ? ny : nx) === 0 ? 1 : toward >= 0 ? 1 : -1;
  const bow = Math.min(len * 0.2, (g.wide ? g.h : g.w) * BOW_MAX) * sign;
  const cx = mx + nx * bow * 2;
  const cy = my + ny * bow * 2;
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * cx + t * t * b.x,
    y: u * u * a.y + 2 * u * t * cy + t * t * b.y,
  };
}

/** The panels the flight needs, most needed first: the destination's, the start's, then the ones between (and within `reach` map px of the arc). */
export function panelsFor(g: MapGeo, a: Pt, b: Pt, reach: number): readonly number[] {
  const along = (p: Pt): number => (g.wide ? p.x : p.y);
  const at = (p: Pt): number => g.panels.findIndex((q) => along(p) >= q.from && along(p) < q.from + q.len);
  const dest = Math.max(0, at(b));
  const start = Math.max(0, at(a));
  const lo = Math.min(along(a), along(b)) - reach;
  const hi = Math.max(along(a), along(b)) + reach;
  const rest = g.panels
    .map((q, i) => ({ q, i }))
    .filter(({ q, i }) => i !== dest && i !== start && q.from + q.len >= lo && q.from <= hi)
    .map(({ i }) => i);
  return [...new Set([dest, start, ...rest])];
}

/** Everything about the flight at `k` (0 to 1). */
export interface FlyFrame {
  /** The camera's centre in map px, and its scale (screen px per map px). */
  readonly camX: number;
  readonly camY: number;
  readonly scale: number;
  /** The plane in map px, the way it leans (radians, 0 is nose up; `jetTilt`), its bank, its size (0 to 1) and opacity, and how high it is (the shadow's offset). */
  readonly planeX: number;
  readonly planeY: number;
  readonly heading: number;
  readonly bank: number;
  readonly planeSize: number;
  readonly planeAlpha: number;
  readonly altitude: number;
  /** Share of the dotted route laid from start to end (0 to 1: all of it is down before the jet leaves), and the share of it flown. */
  readonly route: number;
  readonly trail: number;
  /** The vignette (0 to 1), the cloud layer's opacity and the flash at the end (0 to 1). */
  readonly rush: number;
  readonly clouds: number;
  readonly flash: number;
  /** The destination's plate: how far it has popped up (it goes again in the dive), and how far it has grown on the way. */
  readonly plate: number;
  readonly grow: number;
  /** The share of the beat the plane is cruising (for the propeller's and the clouds' pace). */
  readonly cruising: boolean;
}

/** Scales of the flight for a screen of `w` by `h` logical px: low and close at the start, high on the way, close on the destination. */
export function flyScales(g: MapGeo, w: number, h: number): { start: number; high: number; end: number } {
  // The map's short side must fill the screen's, so no edge of the painting shows at altitude.
  const fit = g.wide ? h / g.h : w / g.w;
  const high = Math.max(fit, (g.wide ? w : h) / (g.wide ? 2100 : 2600));
  const end = Math.max(fit * 2.1, (Math.min(w, h) * 0.9) / 260);
  return { start: end * 0.8, high, end };
}

/** Keeps the camera inside the painting, so its edge never shows beside the map (and its far ends, where the first and last places sit). */
export function clampCam(g: MapGeo, p: Pt, scale: number, w: number, h: number): Pt {
  const lim = (len: number, view: number, v: number): number => {
    const half = view / (2 * scale);
    return half * 2 >= len ? len / 2 : Math.min(len - half, Math.max(half, v));
  };
  return { x: lim(g.w, w, p.x), y: lim(g.h, h, p.y) };
}

/** The flight's three parts, as shares of it: the whole route is looked at, the jet flies it, then it dives. */
export const FLY_HOLD = 0.3;
export const FLY_LAND = 0.83;
/** The overview: how much of the screen the route may take across and down, and how close it may be for a short hop (times the flying height). */
const VIEW = { across: 0.74, down: 0.66, closest: 1.2, settle: 1.06 } as const;
/** The painting is never narrower on the screen than this share of the screen's long side, however long the hop. */
const LEAST_MAP = 0.125;
/** The camera leaves the overview late: it hangs back while the jet crosses the screen, then goes with it. */
const FOLLOW_POWER = 1.6;

/** How far from the screen's middle what matters may stand, as a share of the way to its edge. */
const IN_SIGHT = 0.84;
/** The same for the destination, whose plate needs room beside it, until the dive. */
const PLATE_ROOM = 0.6;

/** The camera moved only as far as keeps `p` (map px) in sight, off the painting's edge if it must: past it lie the page's border and the map's colours. */
function seeing(at: Pt, p: Pt, scale: number, w: number, h: number, share = IN_SIGHT): Pt {
  const keep = (c: number, q: number, half: number): number =>
    Math.min(q + half, Math.max(q - half, c));
  return {
    x: keep(at.x, p.x, (share * w) / 2 / scale),
    y: keep(at.y, p.y, (share * h) / 2 / scale),
  };
}

export interface Overview {
  /** The camera's centre in map px and its scale. */
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

/** The look at the whole hop before the jet leaves: both places on the screen, as close as that allows. */
export function overviewOf(g: MapGeo, a: Pt, b: Pt, w: number, h: number): Overview {
  const { high } = flyScales(g, w, h);
  const least = (LEAST_MAP * Math.max(w, h)) / (g.wide ? g.h : g.w);
  const both = Math.min(
    (VIEW.across * w) / Math.max(1, Math.abs(b.x - a.x)),
    (VIEW.down * h) / Math.max(1, Math.abs(b.y - a.y)),
  );
  const scale = Math.min(high * VIEW.closest, Math.max(least, both));
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const at = seeing(
    seeing(clampCam(g, mid, scale, w, h), b, scale, w, h, PLATE_ROOM),
    a,
    scale,
    w,
    h,
  );
  return { ...at, scale };
}

/** The flight at `k` from `a` to `b` on map `g` for a screen of `w` by `h`. */
export function flyAt(k: number, g: MapGeo, a: Pt, b: Pt, w: number, h: number): FlyFrame {
  const c = clamp01(k);
  const sc = flyScales(g, w, h);
  const over = overviewOf(g, a, b, w, h);
  const u = clamp01((c - FLY_HOLD) / (FLY_LAND - FLY_HOLD));
  // Slow off the ground, quick in the middle, easing as it arrives.
  const t = smooth(u);
  const p = arcAt(g, a, b, t);
  // The heading is the arc's own direction, looked at a little back from its end so the nose never snaps round on arrival.
  const from = arcAt(g, a, b, Math.min(0.985, t));
  const ahead = arcAt(g, a, b, Math.min(1, t + 0.015));
  const heading = jetTilt(Math.atan2(ahead.x - from.x, -(ahead.y - from.y)), b.x - a.x);
  const lift = smooth(clamp01((c - FLY_HOLD * 0.7) / 0.14));
  const dive = clamp01((c - FLY_LAND) / (1 - FLY_LAND));
  const diveE = dive * dive * dive;
  // The camera settles over the whole route, hangs there while the jet sets off, then closes in on the destination with it.
  const follow = Math.pow(t, FOLLOW_POWER);
  const near = Math.max(sc.high, over.scale);
  const settle = 1 + (VIEW.settle - 1) * (1 - smooth(clamp01(c / (FLY_HOLD * 0.6))));
  const scale = over.scale * settle * Math.pow(near / over.scale, follow) * Math.pow(sc.end / near, diveE);
  const goal = clampCam(g, b, scale, w, h);
  const cam = { x: over.x + (goal.x - over.x) * follow, y: over.y + (goal.y - over.y) * follow };
  const at = seeing(
    seeing(cam, b, scale, w, h, PLATE_ROOM + (1 - PLATE_ROOM) * smooth(clamp01(dive * 2))),
    p,
    scale,
    w,
    h,
  );
  return {
    camX: at.x,
    camY: at.y,
    scale,
    planeX: p.x,
    planeY: p.y,
    heading,
    bank: Math.sin(u * 7) * 0.1 * (1 - dive),
    planeSize: (0.55 + 0.2 * lift + 0.25 * follow) * (1 - 0.55 * smooth(dive)),
    planeAlpha: 1 - smooth(clamp01((dive - 0.55) / 0.35)),
    altitude: lift * (1 - smooth(dive)),
    route: smooth(clamp01((c - 0.05) / (FLY_HOLD * 0.75))),
    trail: t,
    rush: clamp01(Math.sin(u * Math.PI) * 0.25 + diveE * 0.7),
    clouds: smooth(clamp01((u - 0.1) / 0.3)) * (1 - smooth(clamp01((c - FLY_LAND) / 0.08))),
    flash: smooth(clamp01((c - 0.9) / 0.1)),
    plate: smooth(clamp01((c - 0.04) / 0.1)) * (1 - smooth(clamp01((dive - 0.35) / 0.4))),
    grow: smooth(clamp01((c - FLY_HOLD) / (FLY_LAND - FLY_HOLD))),
    cruising: u > 0 && c < FLY_LAND,
  };
}

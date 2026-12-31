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
  /** The plane in map px, its heading (radians, 0 is up), its bank, its size (0 to 1) and opacity, and how high it is (the shadow's offset). */
  readonly planeX: number;
  readonly planeY: number;
  readonly heading: number;
  readonly bank: number;
  readonly planeSize: number;
  readonly planeAlpha: number;
  readonly altitude: number;
  /** Share of the dotted trail laid (0 to 1). */
  readonly trail: number;
  /** Speed lines and vignette (0 to 1), the cloud layer's opacity, the destination's name popping (0 to 1) and the flash at the end (0 to 1). */
  readonly rush: number;
  readonly clouds: number;
  readonly label: number;
  readonly flash: number;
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

const T_LIFT = 0.12;
const T_LAND = 0.76;

/** The flight at `k` from `a` to `b` on map `g` for a screen of `w` by `h`. */
export function flyAt(k: number, g: MapGeo, a: Pt, b: Pt, w: number, h: number): FlyFrame {
  const c = clamp01(k);
  const sc = flyScales(g, w, h);
  const u = clamp01((c - T_LIFT * 0.6) / (T_LAND - T_LIFT * 0.6));
  // Slow off the ground, quick in the middle, easing as it arrives.
  const tPlane = smooth(u);
  const p = arcAt(g, a, b, tPlane);
  // The heading is the arc's own direction, looked at a little back from its end so the nose never snaps round on arrival.
  const from = arcAt(g, a, b, Math.min(0.985, tPlane));
  const ahead = arcAt(g, a, b, Math.min(1, tPlane + 0.015));
  const heading = Math.atan2(ahead.x - from.x, -(ahead.y - from.y));
  // The camera follows a little behind the plane, then settles on the destination for the dive.
  const cam = arcAt(g, a, b, clamp01(tPlane - 0.05 * (1 - smooth(clamp01((c - 0.6) / 0.16)))));
  const lift = smooth(clamp01(c / T_LIFT));
  const dive = clamp01((c - T_LAND) / (1 - T_LAND));
  const diveE = dive * dive * dive;
  // Scale: out and up in the lift, steady, then a geometric dive in.
  const up = sc.start + (sc.high - sc.start) * smooth(clamp01(c / 0.2));
  const scale = dive > 0 ? sc.high * Math.pow(sc.end / sc.high, diveE) : up;
  const want = dive > 0 || c > 0.88 ? b : cam;
  const at = clampCam(g, want, scale, w, h);
  return {
    camX: at.x,
    camY: at.y,
    scale,
    planeX: p.x,
    planeY: p.y,
    heading,
    bank: Math.sin(c * 9) * 0.1 * (1 - dive),
    planeSize: (0.45 + 0.55 * lift) * (1 - 0.55 * smooth(dive)),
    planeAlpha: 1 - smooth(clamp01((dive - 0.55) / 0.35)),
    altitude: lift * (1 - smooth(dive)),
    trail: tPlane,
    rush: clamp01(Math.sin(clamp01(u) * Math.PI) * 0.8 + diveE),
    clouds: smooth(clamp01((c - 0.04) / 0.2)) * (1 - smooth(clamp01((c - 0.8) / 0.12))),
    label: clamp01((c - 0.8) / 0.14),
    flash: smooth(clamp01((c - 0.9) / 0.1)),
    cruising: c > T_LIFT * 0.6 && c < T_LAND,
  };
}

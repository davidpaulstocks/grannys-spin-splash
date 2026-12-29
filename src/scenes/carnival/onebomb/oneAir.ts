/** The bomb in the air: one flies at a time, its shadow runs to the row its landing is on, and a throw at nothing comes down on the lawn there. */

import { view } from '../../../utils/view';
import { chainLeftMs } from '../bigcharge/chainSeam';
import { BOLT_SPEED } from '../carnival.data';
import type { Bolt } from '../controls/fire.types';
import type { DepthPlace } from '../depthfire/DepthFire';
import { BACK_FROM, NO_CARRY } from '../depthfire/depthfire.data';
import {
  depthAt,
  lawnY,
  scaleAt,
  unit,
  type DepthSpan,
  type Pt,
} from '../depthfire/depthFireRules';
import type { LauncherId } from '../launchers/launcher.types';
import { ONE, ONE_MISS } from './onebomb.data';
import { oneBombNow } from './onebombRules';
import { arcOnce } from '../freeaim/arcRules';
import { paceFor } from '../freeaim/slowmoRules';
import { paceAt } from './weightRules';

/** The scene's bolts, while a scene plays one bomb a throw. */
export const oneAir: { bolts: (() => readonly Bolt[]) | null } = { bolts: null };

/** How long until the bomb in the air is down, ms (0: none is). */
export function airMs(bolts: readonly Bolt[] = oneAir.bolts?.() ?? []): number {
  if (!oneBombNow()) return 0;
  let most = 0;
  for (const b of bolts)
    if (b.alive) most = Math.max(most, 1 + (b.left / (BOLT_SPEED * (b.speed ?? 1))) * 1000);
  return Math.max(most, chainLeftMs());
}

/** A zinger may carry on into one more creature (never where a bomb ends at its first hit). */
export const mayCarry = (id: LauncherId): boolean => !oneBombNow() && !NO_CARRY.includes(id);

/** Its way may be let out as it follows its creature: that is no bounce, and it goes on following. */
export const staysUp = (chase: object | undefined): boolean => oneBombNow() && !!chase;

/** What a flight here keeps beside its chase. */
export interface OneFlight {
  /** 0 to 1: how far its arc has leaned from the spot in the picture to the lawn under it. */
  lean?: number;
  /** The height on the screen its landing is at now: its creature's, or the spot's own. */
  endY?: number;
}
type Flying = OneFlight & {
  readonly id: number | null;
  readonly flown: number;
  readonly first: number;
  readonly speed: number;
};

/** A frame (`dt` s) of flight `c` before it moves: its pace, and, with nothing to meet at its end (`end`: what it follows, will it meet it), its lean onto the lawn. */
export function oneStep(
  b: Pick<Bolt, 'y' | 'angle' | 'left' | 'speed'>,
  meet: number,
  c: Flying,
  end: { readonly y: number; readonly meets: boolean } | null,
  dt: number,
): void {
  if (!oneBombNow()) return;
  // A throw at nothing ends where the ring lies, no further on.
  if (c.id === null && c.flown === 0) b.left = c.first;
  const left = Math.max(0, meet - c.flown);
  const rate = BOLT_SPEED * c.speed;
  b.speed =
    c.speed *
    paceFor(
      c.id,
      !!end?.meets,
      (left / rate) * 1000,
      (meet / rate) * 1000,
      paceAt(c.flown / Math.max(1, meet)),
    );
  c.endY = end?.meets ? end.y : b.y + Math.sin(b.angle) * Math.max(0, meet - c.flown);
  const by = dt / ONE_MISS.leanS;
  c.lean = unit((c.lean ?? (end ? 0 : 1)) + (end?.meets ? -by : by));
}

/** How deep the bomb is at `p` of its way: evenly to the row it lands on (null: as before). */
export const oneDepth = (
  f: { readonly chase?: OneFlight },
  p: number,
  s: DepthSpan,
): number | null =>
  oneBombNow() && f.chase?.endY !== undefined ? depthAt(f.chase.endY, s) * unit(p) : null;

/** The way down from the spot in the picture at height `y` to the lawn on its row; none on the back fence, which is struck where it is. */
function dropTo(y: number, place: Pick<DepthPlace, 'span' | 'lawn'>): number {
  const u = depthAt(y, place.span);
  return u >= BACK_FROM ? 0 : Math.max(0, lawnY(u, place.lawn) - y);
}

/** The bomb's lift `up` px at `p` of its way, brought down to the lawn when it is thrown at nothing. */
export function landLift(
  b: Pick<Bolt, 'y'>,
  f: { readonly chase?: OneFlight },
  p: number,
  up: number,
  place: Pick<DepthPlace, 'span' | 'lawn'>,
): number {
  const lean = f.chase?.lean ?? 0;
  if (lean <= 0 || !oneBombNow()) return arcOnce(f, up);
  return arcOnce(f, up - dropTo(f.chase?.endY ?? b.y, place) * lean * p * p);
}

/** The previewed arc of a throw at nothing comes down on the lawn too, in the ring. */
export function landPoints(
  pts: Pt[],
  locked: boolean,
  place: Pick<DepthPlace, 'span' | 'lawn'>,
): Pt[] {
  const last = pts[pts.length - 1];
  if (locked || !last || !oneBombNow()) return pts;
  const drop = dropTo(last.y, place);
  return pts.map((q, i) => ({ x: q.x, y: q.y + drop * (i / (pts.length - 1)) ** 2 }));
}

/** The one place's own depth, told by `attachOneBomb` (null: none). */
export const oneRow: { place: (() => DepthPlace | null) | null } = { place: null };

export interface Row {
  /** The lawn under a thing at that height on the screen. */
  readonly y: number;
  readonly u: number;
  /** How big things are drawn on that row, against the nearest. */
  readonly scale: number;
  /** It is on the back fence, not the lawn. */
  readonly fence: boolean;
}

/** The row on the lawn of whatever is at screen height `y`: the one answer for creatures, bombs, rings and splashes. */
export function rowAt(y: number, place = oneBombNow() ? oneRow.place?.() : null): Row | null {
  if (!place) return null;
  const u = depthAt(y, place.span);
  return { y: lawnY(u, place.lawn), u, scale: scaleAt(u), fence: u >= BACK_FROM };
}
/** A splash's size on the row at `y` (1 where nothing has a depth). */
export const rowSize = (y: number): number => rowAt(y)?.scale ?? 1;
/** Bomb `b`'s size as its splash is drawn: by the row it came down on. */
export const rowBomb = (b: Pick<Bolt, 'y' | 'size'>): number => b.size * rowSize(b.y);

/** A throw comes down inside the picture, so its landing is always seen. */
export const oneSides = (left: number, right: number): Pick<DepthSpan, 'sides'> =>
  oneBombNow() ? { sides: [left + ONE_MISS.sidePx, right - ONE_MISS.sidePx] } : {};

/** How near a creature's body a throw must be aimed to be meant for it, px. */
export const aimPx = (upright: boolean = view.portrait): number =>
  ONE.aimPx[upright ? 'upright' : 'sideways'];

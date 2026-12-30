/** Pure rules of grounded creatures (unit-tested): what each is, the row it stands on, where its feet are, when a foot or a landing happens, how its shadow lies. */

import { actorSize } from '../../../r3d/diorama/dioramaRules';
import { nearFloor } from '../nearfloor/nearFloorRules';
import type { Lawn } from '../depthfire/depthFireRules';
import { lawnY } from '../depthfire/depthFireRules';
import {
  CLASS_OF,
  CLASS_OF_MOVE,
  DUST,
  FLY,
  GAIT,
  GROUND,
  GROUND_MOVES,
  HEAD,
  HOVER,
  SHADOW,
  type MotionClass,
} from './grounded.data';

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** What a creature is: its row in the table, else by how it moves (a set piece's own move: it is left be). Never unknown. */
export function classOf(id: string, behaviour: string): MotionClass {
  return CLASS_OF[id] ?? CLASS_OF_MOVE[behaviour] ?? 'still';
}

/** Whether it is put on the lawn (its path is moved to the ground): a ground creature that comes in from the side. */
export const putOnLawn = (cls: MotionClass, behaviour: string): boolean =>
  cls === 'ground' && GROUND_MOVES.includes(behaviour);

/** A creature's own row on the lawn, 0 (near edge) to 1 (the fence's foot): spread evenly through the crowd by its number. */
export function rowOf(id: number, hops: boolean): number {
  const k = (id * 0.6180339887498949) % 1;
  const floor = nearFloor();
  const min = Math.max(GROUND.rows.min, floor);
  // A hopper's arcs need room above its row, so the floor lifts its ceiling too.
  const max = Math.max(hops ? GROUND.rows.hopMax : GROUND.rows.max, floor + GROUND.rows.floorRoom);
  return min + (max - min) * k;
}

/** From a body's middle to its feet on row `u`, px (smaller far up the lawn, as everything is). */
export const halfFeet = (size: number, u: number, tall = 1): number =>
  size * 0.5 * tall * GROUND.feet * actorSize(1 - clamp(u, 0, 1));

/** The height of a body's middle when its feet stand on row `u`. */
export const centreOn = (lawn: Lawn, u: number, size: number, tall = 1): number =>
  lawnY(u, lawn) - halfFeet(size, u, tall);

export interface GroundIn {
  readonly behaviour: string;
  readonly id: number;
  readonly size: number;
  /** The picture's height to its longest side (a crab is wide, a bunny round). */
  readonly tall: number;
  /** The motion's own height now, and its line (a dasher's or weaver's centre). */
  readonly my: number;
  readonly cy: number;
  readonly lawn: Lawn;
  readonly top: number;
  readonly bottom: number;
}

export interface Grounded {
  /** Where its middle is drawn, and what the hit circle follows. */
  readonly y: number;
  /** How far its feet are off the lawn, px. */
  readonly hop: number;
  readonly row: number;
}

/**
 * Where a ground creature's middle is: the path it always had, carried to the lawn as a whole. A hopper
 * keeps its own hops (they start and end on its row), a dasher's bob lifts it off its row and sets it
 * back, a walker or weaver goes as it went. Kept between the fence's foot and the lawn's near edge.
 */
export function groundedAt(g: GroundIn): Grounded {
  const hops = g.behaviour === 'bounce';
  const u = rowOf(g.id, hops);
  const rest = centreOn(g.lawn, u, g.size, g.tall);
  let y: number;
  let hop = 0;
  if (hops) {
    const base = g.bottom - g.size / 2;
    y = g.my + (rest - base);
    hop = Math.max(0, base - g.my);
  } else if (g.behaviour === 'dash') {
    hop = Math.abs(g.my - g.cy) * GROUND.dashLift;
    y = rest - hop;
  } else {
    y = g.my + (rest - g.cy);
  }
  const near =
    nearFloor() > 0
      ? centreOn(g.lawn, nearFloor(), g.size, g.tall)
      : g.lawn.nearY - halfFeet(g.size, 0, g.tall);
  const far = hops ? g.top + g.size * 0.35 : centreOn(g.lawn, GROUND.rowCeil, g.size, g.tall);
  const lo = Math.max(g.top + g.size * 0.35, Math.min(far, near));
  const out = clamp(y, lo, near);
  return { y: out, hop, row: u };
}

/** One frame of walking: the stride's phase advanced by `speed` px/s over `dt` s, and whether a foot came down. */
export function stepPhase(
  phase: number,
  speed: number,
  dt: number,
  size: number,
  id: string,
): { phase: number; foot: boolean } {
  const stride = Math.max(8, size * (GAIT[id]?.stride ?? GROUND.stride));
  const hz = Math.min(GROUND.maxHz, speed / stride);
  const next = phase + hz * dt;
  return { phase: next, foot: Math.floor(next) > Math.floor(phase) };
}

/** Whether a hopper that was `was` px up and is `now` px up has landed: it came down onto its row this frame. */
export const landed = (was: number, now: number): boolean =>
  was > GROUND.downPx && now <= GROUND.downPx;

/** The squash, 0 to `max`, of a contact `ageMs` ago lasting `ms`: hardest at once, easing out. */
export function contactSquash(ageMs: number, ms: number, max: number): number {
  if (ageMs < 0 || ageMs >= ms) return 0;
  const k = 1 - ageMs / ms;
  return max * k * k;
}

export interface Looking {
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
  /** Up, px, drawn and nothing more (the hit circle does not move). */
  readonly lift: number;
  /** How much of the body's own idle rise it keeps. */
  readonly riseMul: number;
}

export interface LookIn {
  readonly cls: MotionClass;
  readonly id: string;
  readonly size: number;
  readonly tall: number;
  readonly ageS: number;
  readonly phase: number;
  readonly vx: number;
  readonly vy: number;
  /** The body's own breath and lean (from the depth stage) that this adds to. */
  readonly base: { readonly sx: number; readonly sy: number; readonly rot: number };
  /** Walkers: the stride's phase, ms since a foot came down and since a landing, and the feet's height off the lawn. */
  readonly stride: number;
  readonly footMs: number;
  readonly landMs: number;
  readonly hop: number;
  readonly walking: boolean;
}

export const NO_LOOK: Looking = { sx: 1, sy: 1, rot: 0, lift: 0, riseMul: 1 };

/** How a creature holds itself this frame, by what it is. */
export function lookOf(i: LookIn): Looking {
  const { base } = i;
  const w = Math.PI * 2;
  if (i.cls === 'ground') {
    const g = GAIT[i.id];
    const squash = Math.max(
      contactSquash(i.landMs, GROUND.landMs, GROUND.landSquash),
      i.walking ? contactSquash(i.footMs, GROUND.footMs, GROUND.footSquash) : 0,
    );
    const bob = i.walking ? Math.abs(Math.sin(Math.PI * i.stride)) * (g?.bob ?? GROUND.bob) : 0;
    // On the move the stage's own breath and lean are dropped: the gait is the motion.
    const moving = i.walking || i.hop > GROUND.downPx;
    const air =
      i.hop > GROUND.downPx ? clamp(Math.abs(i.vy) / HEAD.climbAt, 0, 1) * HEAD.stretch : 0;
    const sy = (moving ? 1 : base.sy) * (1 - squash) * (1 + air);
    const half = i.size * 0.5 * i.tall * GROUND.feet;
    return {
      sx: (moving ? 1 : base.sx) * (1 + squash * 0.6) * (1 - air * 0.5),
      sy,
      rot:
        (moving ? 0 : base.rot) +
        (i.walking && g?.rock ? Math.sin(Math.PI * i.stride) * g.rock : 0),
      // The feet stay down when the body is squashed: the middle comes down with the top.
      lift: bob * i.size + (sy - 1) * half,
      riseMul: 0,
    };
  }
  if (i.cls === 'fly') {
    const beat = Math.sin((i.ageS * FLY.hz + i.phase) * w);
    const bank = clamp(i.vy / FLY.bankAt, -1, 1) * Math.sign(i.vx || 1) * FLY.bank;
    return {
      sx: base.sx * (1 - beat * FLY.beat * 0.5),
      sy: base.sy * (1 + beat * FLY.beat),
      rot: base.rot + bank,
      lift: (Math.sin((i.ageS * FLY.bobHz + i.phase) * w) * FLY.bob + beat * FLY.lift) * i.size,
      riseMul: 1,
    };
  }
  if (i.cls === 'hover') {
    return {
      sx: base.sx,
      sy: base.sy,
      rot: base.rot + Math.sin((i.ageS * HOVER.swayHz + i.phase) * w) * HOVER.sway,
      lift: Math.sin((i.ageS * HOVER.bobHz + i.phase) * w) * HOVER.bob * i.size,
      riseMul: HOVER.rise,
    };
  }
  return { sx: base.sx, sy: base.sy, rot: base.rot, lift: 0, riseMul: 1 };
}

export interface ShadowIn {
  readonly cls: MotionClass;
  readonly x: number;
  /** Where its feet are now, and its size. */
  readonly feetY: number;
  readonly size: number;
  /** A ground creature's row's lawn height, and how far its feet are off it. */
  readonly rowY: number;
  readonly hop: number;
  readonly lawn: Lawn;
}

export interface ShadowOut {
  readonly y: number;
  /** Times the shadow's usual width and darkness. */
  readonly wide: number;
  readonly alpha: number;
}

/** Where a creature's shadow lies on the lawn, and how big and dark: tight and dark under feet, small and soft far below a wing. */
export function shadowOf(s: ShadowIn): ShadowOut {
  const range = s.lawn.nearY - s.lawn.footY;
  const top = s.lawn.footY + range * SHADOW.keepFromFoot;
  if (s.cls === 'ground') {
    const k = clamp(s.hop / (s.size * SHADOW.far), 0, 1);
    return {
      y: s.rowY + s.size * SHADOW.feet.lower,
      wide: SHADOW.feet.wide * (1 - SHADOW.shrink * k),
      alpha: SHADOW.feet.alpha * (1 - SHADOW.fade * k),
    };
  }
  const gap =
    s.cls === 'fly'
      ? FLY.shadowGap * s.size
      : s.cls === 'hover'
        ? HOVER.shadowGap * s.size
        : clamp(s.lawn.nearY - s.feetY, 0, s.size * SHADOW.mixedGap);
  // Never above the feet: a creature below the lawn's near edge would else have its shadow laid across its own body.
  const y = Math.max(s.feetY, clamp(s.feetY + gap, top, s.lawn.nearY));
  const up = Math.max(0, y - s.feetY);
  const k = clamp(up / (s.size * SHADOW.far), 0, 1);
  return { y, wide: 1 - SHADOW.shrink * k, alpha: 1 - SHADOW.fade * k };
}

/** Whether this footfall kicks up dust. */
export const kicksDust = (count: number, speed: number): boolean =>
  speed >= DUST.fastAt && count % DUST.every === 0;

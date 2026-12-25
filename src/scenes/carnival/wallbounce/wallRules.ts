/** The pure part of side-wall bounces (unit-tested in `tests/unit/wallBounce.test.ts`): where a step meets a side, the reflection, which bombs bounce, the bank-shot cap. */

import { WALL, WALL_BOUNCE_ON } from './wallBounce.data';

/** The two walls, x px. */
export interface Walls {
  readonly left: number;
  readonly right: number;
}

/** What a bounce decision reads on a bomb. */
export interface WallBolt {
  x: number;
  y: number;
  angle: number;
  left: number;
  fixed: boolean;
  cageOnly: boolean;
  walls?: number;
  wallMax?: number;
  held?: unknown;
  bounce?: unknown;
  path?: unknown;
  roll?: unknown;
  burrow?: unknown;
  stick?: unknown;
  landing?: unknown;
  seek?: unknown;
  mega?: boolean;
  over?: number | null;
}

/** Bounces a bomb from launcher archetype `archetype` gets (the ricochet power counts as bouncy); 0 for a fixed aim or with the switch off. */
export function wallMaxFor(
  archetype: string,
  ricochetPower: boolean,
  fixed: boolean,
  on = WALL_BOUNCE_ON,
): number {
  if (!on || fixed) return 0;
  return archetype === 'bouncer' || ricochetPower ? WALL.bouncyMax : WALL.plainMax;
}

/** True for a bomb that handles its own flight (a pinball, boomerang, roller, geyser, sticky, lob, seeker, mega, one flying over things, a fixture aim): no wall bounce. */
export function skipsWalls(b: WallBolt): boolean {
  return (
    b.fixed ||
    b.cageOnly ||
    !!b.held ||
    !!b.bounce ||
    !!b.path ||
    !!b.roll ||
    !!b.burrow ||
    !!b.stick ||
    !!b.landing ||
    !!b.seek ||
    !!b.mega ||
    (b.over !== null && b.over !== undefined)
  );
}

/** Where a step of `step` px from (x, y) at `angle` crosses a wall, going outward: the point, the px travelled to it, the side. Null if it stays inside. */
export function wallCrossing(
  x: number,
  y: number,
  angle: number,
  step: number,
  w: Walls,
): { x: number; y: number; travelled: number; side: 'left' | 'right' } | null {
  const c = Math.cos(angle);
  if (step <= 0 || Math.abs(c) < 1e-6) return null;
  const nx = x + c * step;
  let side: 'left' | 'right' | null = null;
  if (c < 0 && x >= w.left && nx < w.left) side = 'left';
  else if (c > 0 && x <= w.right && nx > w.right) side = 'right';
  if (!side) return null;
  const wx = side === 'left' ? w.left : w.right;
  const travelled = (wx - x) / c;
  return { x: wx, y: y + Math.sin(angle) * travelled, travelled, side };
}

/** The angle after bouncing off a side wall (the up-down part kept, the sideways part turned round). */
export function reflectSide(angle: number): number {
  const a = Math.PI - angle;
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** The way a bomb has left after bouncing: what it had less what it flew to the wall, but never under the carry for a view `width` px wide. */
export function carryAfter(left: number, travelled: number, width: number): number {
  const carry = Math.min(WALL.carryMaxPx, Math.max(WALL.carryMinPx, width * WALL.carryShare));
  return Math.max(left - travelled, carry);
}

/**
 * Bounces bomb `b` if its next `step` px would leave through a side: it is put on the wall, turned
 * round, given its carry, and its count goes up. Returns the side bounced off, or null. A bounce
 * never touches its pierces or ricochet hops.
 */
export function bounceOffWalls(
  b: WallBolt,
  step: number,
  w: Walls,
  width: number,
): 'left' | 'right' | null {
  if ((b.walls ?? 0) >= (b.wallMax ?? 0) || skipsWalls(b)) return null;
  const hit = wallCrossing(b.x, b.y, b.angle, Math.min(step, b.left), w);
  if (!hit) return null;
  b.x = hit.x;
  b.y = hit.y;
  b.angle = reflectSide(b.angle);
  b.left = carryAfter(b.left, hit.travelled, width);
  b.walls = (b.walls ?? 0) + 1;
  return hit.side;
}

/** The bank-shot bonus's allowance: `bankCapPerWave` bonuses a wave, the count starting again when the wave key changes. */
export class BankLedger {
  private _key = '';
  private _used = 0;

  constructor(private readonly _cap: number = WALL.bankCapPerWave) {}

  /** Takes one bonus for wave `key` if any is left. */
  take(key: string): boolean {
    if (key !== this._key) {
      this._key = key;
      this._used = 0;
    }
    if (this._used >= this._cap) return false;
    this._used++;
    return true;
  }

  get used(): number {
    return this._used;
  }
}

/** The session's one allowance. */
const LEDGER = new BankLedger();

/** The wave the cap counts in: the place, its boss tries and the wave being played. */
export function waveKey(
  placeId: string,
  s: { bossTries: number; waveInRound: number; wavesCleared: number },
): string {
  return `${placeId}:${s.bossTries}:${s.wavesCleared}:${s.waveInRound}`;
}

/** True when bolt `b` reaching `h` is a bank shot that may still pay its bonus (taking one from the wave's allowance). */
export function isBankShot(
  b: { walls?: number },
  h: { kind: string },
  boss: boolean,
  key: string,
  l: BankLedger = LEDGER,
): boolean {
  if ((b.walls ?? 0) <= 0 || h.kind !== 'target' || boss) return false;
  return l.take(key);
}

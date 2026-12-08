/**
 * The things around Granny's walking (pure, so they are unit-tested): where the map's coins lie, the arrow at the screen's edge that points toward the next place, and the shape of
 * her waddle.
 */

import type { Bounds } from './walkRules';
import type { Point } from './mapRules';

/** A coin on the map is collected within this many px of Granny. */
export const COIN_REACH_PX = 56;
/** Coins stand this far from the place they belong to (and from every landmark), and this far from the map's edges. */
const COIN_CLEAR_PX = 150;
const COIN_RING_MIN_PX = 190;
const COIN_RING_SPAN_PX = 130;
const GOLDEN_ANGLE = 2.399963;
const COIN_TRIES = 6;
const COIN_RETRY_TURN = 0.9;

/** An arrow at the screen's edge keeps this far inside it. */
export const ARROW_INSET_PX = 64;

/** Her waddle: a rock left and right (degrees), a bob (px), steps a second, and the squash on each footfall. */
export const ROCK_DEG = 6;
export const BOB_PX = 6;
export const STEPS_PER_SECOND = 3.2;
export const SQUASH = 0.07;

/** A coin to find: a stable id, its number in the set (what is saved when it is taken), what it is worth and where it lies on the map. */
export interface CoinSpot {
  readonly id: string;
  readonly index: number;
  readonly value: number;
  readonly x: number;
  readonly y: number;
}

/** A landmark on the map: its place id and where it stands. */
export interface Landmark extends Point {
  readonly id: string;
}

/**
 * Where a set of map coins lies: `perPlace` by each of the `anchors` (the last places passed), a
 * ring's distance from the landmark, at points worked out from the set's serial (so a reload shows
 * the same coins and the next set puts them elsewhere), inside `bounds`, clear of every landmark
 * (the later places, caged leaders and the pills are kept clear by the ring and the control band)
 * and, where given, above `maxY` (the controls' band). Coins already `taken` are left out.
 */
export function coinSpots(
  landmarks: readonly Landmark[],
  anchors: readonly string[],
  perPlace: number,
  serial: number,
  value: number,
  taken: readonly number[],
  bounds: Bounds,
  maxY: number | null = null,
): readonly CoinSpot[] {
  const coins: CoinSpot[] = [];
  const limitY = maxY === null ? bounds.maxY : Math.min(bounds.maxY, maxY);
  anchors.forEach((anchor, j) => {
    const place = landmarks.find((l) => l.id === anchor);
    if (!place) return;
    for (let k = 0; k < perPlace; k++) {
      const index = j * perPlace + k;
      const seed = serial * 7 + index + 1;
      const radius = COIN_RING_MIN_PX + ((seed * 47) % COIN_RING_SPAN_PX);
      for (let attempt = 0; attempt < COIN_TRIES; attempt++) {
        const angle = seed * GOLDEN_ANGLE + attempt * COIN_RETRY_TURN;
        const spot = {
          x: place.x + Math.cos(angle) * radius,
          y: place.y + Math.sin(angle) * radius,
        };
        const inside =
          spot.x >= bounds.minX &&
          spot.x <= bounds.maxX &&
          spot.y >= bounds.minY &&
          spot.y <= limitY;
        const clear = landmarks.every(
          (p) => Math.hypot(p.x - spot.x, p.y - spot.y) >= COIN_CLEAR_PX,
        );
        if (inside && clear) {
          if (!taken.includes(index))
            coins.push({ id: `${serial}-${index}`, index, value, ...spot });
          break;
        }
      }
    }
  });
  return coins;
}

/** The ids of the coins within COIN_REACH_PX of Granny's feet. */
export function coinsInReach(feet: Point, coins: readonly CoinSpot[]): readonly string[] {
  return coins
    .filter((c) => Math.hypot(c.x - feet.x, c.y - feet.y) <= COIN_REACH_PX)
    .map((c) => c.id);
}

/** A rectangle on the screen. */
export interface ScreenRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/**
 * The arrow at the screen's edge that points toward a target that is off screen: where it sits (on
 * the edge of `rect` less ARROW_INSET_PX, on the line from the middle of the screen to the target)
 * and its angle in radians (0 pointing right). Null when the target is on screen.
 */
export function edgeArrow(
  target: Point,
  rect: ScreenRect,
  visible: ScreenRect = rect,
): { readonly x: number; readonly y: number; readonly angle: number } | null {
  const inside =
    target.x >= visible.left &&
    target.x <= visible.right &&
    target.y >= visible.top &&
    target.y <= visible.bottom;
  if (inside) return null;
  const cx = (rect.left + rect.right) / 2;
  const cy = (rect.top + rect.bottom) / 2;
  const halfW = (rect.right - rect.left) / 2 - ARROW_INSET_PX;
  const halfH = (rect.bottom - rect.top) / 2 - ARROW_INSET_PX;
  const dx = target.x - cx;
  const dy = target.y - cy;
  const scale = Math.min(
    halfW / Math.max(1e-6, Math.abs(dx)),
    halfH / Math.max(1e-6, Math.abs(dy)),
  );
  return { x: cx + dx * scale, y: cy + dy * scale, angle: Math.atan2(dy, dx) };
}

/** Her waddle at `phase` (radians; a footfall each time it passes a multiple of pi): the rock, the bob and the squash. */
export function waddlePose(phase: number): {
  readonly rockDeg: number;
  readonly bobPx: number;
  readonly squash: number;
} {
  const wave = Math.sin(phase);
  const grounded = 1 - Math.abs(wave);
  return {
    rockDeg: wave * ROCK_DEG,
    bobPx: Math.abs(wave) * BOB_PX,
    squash: grounded ** 4 * SQUASH,
  };
}

/** How fast the waddle's phase advances while she walks, radians a second: one footfall per step. */
export const WADDLE_RATE = Math.PI * STEPS_PER_SECOND;

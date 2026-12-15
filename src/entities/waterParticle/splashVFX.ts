/**
 * The little radial burst that plays where a water particle lands
 * (CLAUDE.md's WaterParticle.ts responsibility: "splash on impact"), plus
 * the brighter spark burst a spinner throws off when it levels up
 * (2026-09-12, direct user feedback: spinners needed more "juice, momentum,
 * sparks" — a state upgrade is the single most rewarding gameplay moment
 * and previously had zero VFX beyond the SFX + a flat glow-colour swap).
 * All of it is fire-and-forget: tiny shapes tweened out, drawn from the
 * scene's one `impactPool` (a hard cap on how many are alive at once; a piece
 * that finds it busy is dropped).
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { COLOUR } from '../../utils/colour';
import { DURATION, EASE } from '../../utils/tween';
import { impactPoolFor } from './impactPool';

/** A bigger landing (2026-12-15): more droplets, a wider ring; phones keep the lighter one. */
const DROPLET_COUNT = LOW_POWER ? 6 : 9;
/**
 * A fast gun lands sixty hits a second; six short-lived objects for each is
 * hundreds of allocations a second for bursts nobody can tell apart. One
 * splash per this many milliseconds reads identically and costs a fraction.
 */
const SPLASH_MIN_INTERVAL_MS = 55;
const RING_START_RADIUS = 9;
const RING_GROWTH = 4.4;
const RING_WIDTH = 3;
let _lastSplashAt = -Infinity;
const DROPLET_RADIUS = 5;
const BURST_DISTANCE = 28;

const SPARK_COUNT = 10;
const SPARK_LENGTH = 10;
const SPARK_THICKNESS = 2;
const SPARK_BURST_DISTANCE = 34;

const CONFETTI_COUNT = 16;
const CONFETTI_SIZE = 9;
const CONFETTI_THICKNESS_RATIO = 0.55;
const CONFETTI_MIN_SPEED = 60;
const CONFETTI_SPEED_RANGE = 90;
/** How far below the spawn point the flakes settle — the "fall" half of the arc. */
const CONFETTI_FALL = 90;
const CONFETTI_DURATION_MS = 900;

/**
 * Spawns a small radial water-droplet burst centred on (x, y), tinted `colour` (defaults to Water Blue).
 * Returns false when the burst was skipped because another landed a moment ago.
 * `depth` lifts it above an overlay (the gun reveal) when it is not 0.
 */
export function spawnSplash(
  scene: Phaser.Scene,
  x: number,
  y: number,
  colour: number = COLOUR.waterBlue,
  depth = 0,
): boolean {
  const now = scene.time.now;
  if (now - _lastSplashAt < SPLASH_MIN_INTERVAL_MS && now >= _lastSplashAt) return false;
  _lastSplashAt = now;
  const pool = impactPoolFor(scene);

  // The ripple: a ring that opens out from the point of impact.
  pool.play({
    kind: 'hit',
    shape: 'ring',
    size: RING_START_RADIUS,
    thickness: RING_WIDTH,
    x,
    y,
    colour,
    strokeColour: 0xffffff,
    alpha: 0.9,
    depth,
    to: { scale: RING_GROWTH },
    duration: DURATION.stateChange,
    ease: EASE.standardOut,
  });

  for (let i = 0; i < DROPLET_COUNT; i++) {
    const angle = (i / DROPLET_COUNT) * Math.PI * 2 + Math.random() * 0.4;
    pool.play({
      kind: 'hit',
      shape: 'circle',
      size: DROPLET_RADIUS,
      x,
      y,
      colour,
      alpha: 0.9,
      depth,
      to: {
        x: x + Math.cos(angle) * BURST_DISTANCE,
        y: y + Math.sin(angle) * BURST_DISTANCE,
        scale: 0.3,
      },
      duration: DURATION.stateChange,
      ease: EASE.standardOut,
    });
  }
  return true;
}

/**
 * A celebratory multi-colour confetti burst that arcs outward and falls —
 * the payoff VFX for a world's rare easter-egg moment (2026-09-12, direct
 * user feedback asking for "wow factor and unexpected creativity per
 * world"). Distinct from both the splash (round, fast, single-colour) and
 * the sparks (thin, radial, no gravity): these tumble and drop, so the
 * moment reads as a *celebration*, not just another hit reaction.
 */
export function spawnConfetti(
  scene: Phaser.Scene,
  x: number,
  y: number,
  colours: readonly number[],
  depth = 0,
): void {
  const pool = impactPoolFor(scene);
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const speed = CONFETTI_MIN_SPEED + Math.random() * CONFETTI_SPEED_RANGE;
    const startRotation = Math.random() * Math.PI;
    const played = pool.play({
      kind: 'celebration',
      shape: 'rect',
      size: CONFETTI_SIZE,
      thickness: CONFETTI_SIZE * CONFETTI_THICKNESS_RATIO,
      x,
      y,
      colour: colours[i % colours.length] as number,
      alpha: 1,
      depth,
      rotation: startRotation,
      to: {
        x: x + Math.cos(angle) * speed,
        // Positive Y is down, so the burst rises then the tween's own ease
        // settles it lower than it started — a cheap arc without physics.
        y: y + Math.sin(angle) * speed * 0.6 + CONFETTI_FALL,
        rotation: startRotation + (Math.random() - 0.5) * 6,
      },
      duration: CONFETTI_DURATION_MS,
      ease: EASE.standardIn,
    });
    if (!played) break;
  }
}

/**
 * Spawns a bright radiating spark burst centred on (x, y) — thin rotated
 * rectangles instead of the splash's round droplets, so a level-up reads
 * as an energetic "zap" distinct from a plain water hit. Colour defaults
 * to Sunny Gold (CLAUDE.md §5.1 — "Stars, Frenzy, rewards, success").
 */
export function spawnSparks(
  scene: Phaser.Scene,
  x: number,
  y: number,
  colour: number = COLOUR.sunnyGold,
): void {
  const pool = impactPoolFor(scene);
  for (let i = 0; i < SPARK_COUNT; i++) {
    const angle = (i / SPARK_COUNT) * Math.PI * 2 + Math.random() * 0.3;
    const played = pool.play({
      kind: 'celebration',
      shape: 'rect',
      size: SPARK_LENGTH,
      thickness: SPARK_THICKNESS,
      x,
      y,
      colour,
      alpha: 1,
      rotation: angle,
      to: {
        x: x + Math.cos(angle) * SPARK_BURST_DISTANCE,
        y: y + Math.sin(angle) * SPARK_BURST_DISTANCE,
        scale: 0.4,
      },
      duration: DURATION.stateChange,
      ease: EASE.standardOut,
    });
    if (!played) break;
  }
}

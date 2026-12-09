/**
 * The last seconds of a show (owner, 2026-12-08: "maybe we need to show that you are running out
 * of time"): each of the last COUNTDOWN_SECONDS puts its number on the wall in big type (the
 * game's own count-down message), pulses a red wash round the screen's edges and sets the caged
 * bandleader shaking in panic. The edge pulse is skipped on a slow phone.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { showCountdownNumber } from '../game/stageMessages';
import { COUNTDOWN_SECONDS } from './showClock';
import { panicDegrees, tension } from './climax/failRules';
import type { ShowLeader } from './ShowLeader';

/** The edge pulse: how thick the red bands are, how bright they start, and how long they last. */
const EDGE_PX = 70;
const EDGE_ALPHA = 0.5;
const EDGE_MS = 700;
const EDGE_DEPTH = 390;
/** The caged bandleader's panic: the cage leans this far, this many times. */
const PANIC_DEG = 7;
const PANIC_SHAKES = 2;

/** True when `second` (the whole second the dial shows) is one of the counted-down last seconds. */
export function isCountedSecond(second: number): boolean {
  return second >= 1 && second <= COUNTDOWN_SECONDS;
}

/** One counted second begins: the number, the edge pulse and the panic. */
export function countdownBeat(
  scene: Phaser.Scene,
  leader: ShowLeader | null,
  second: number,
): void {
  if (!isCountedSecond(second)) return;
  showCountdownNumber(scene, String(second), second);
  const level = tension(second, COUNTDOWN_SECONDS);
  leader?.panic(PANIC_SHAKES + Math.round(level * 2), panicDegrees(PANIC_DEG, level));
  if (LOW_POWER) return;
  edgePulse(scene, level);
}

/** A red wash round the four edges that fades, over everything but the stage's message. */
function edgePulse(scene: Phaser.Scene, level: number): void {
  const g = scene.add.graphics().setDepth(EDGE_DEPTH);
  const { left, top, width, height } = view;
  g.fillStyle(COLOUR.heatOrange, 1);
  g.fillRect(left, top, width, EDGE_PX);
  g.fillRect(left, view.bottom - EDGE_PX, width, EDGE_PX);
  g.fillRect(left, top, EDGE_PX, height);
  g.fillRect(view.right - EDGE_PX, top, EDGE_PX, height);
  g.setAlpha(EDGE_ALPHA * (0.7 + 0.5 * level));
  scene.tweens.add({
    targets: g,
    alpha: 0,
    duration: EDGE_MS,
    onComplete: () => g.destroy(),
  });
}

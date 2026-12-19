/** The look of the thrown musicians' hits and of a wave's end: pop-up words, the bonk of a dud, confetti, rings. All use the shared particle pool and baked pictures. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import {
  spawnConfetti,
  spawnSparks,
  spawnSplash,
} from '../../../../entities/waterParticle/splashVFX';
import { addBaked } from '../../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import { FLYER_KEY } from './flyerArt';
import type { WaveResult } from './flyerRules';

const DEPTH = 218;
const SOUR = 0x8fa08a;
const POP_RISE_PX = 46;
const POP_MS = 700;
/** A pop-up word is taken off by the real clock this long after its tweens should have ended, ms (a slow or stalled scene clock must not leave it up). */
const POP_HARD_GRACE_MS = 500;
const RING_MS = 420;
const RESULT_WORDS: Record<WaveResult, string | null> = {
  perfect: 'PERFECT WAVE!',
  cleared: 'WAVE CLEARED!',
  nice: 'NICE WAVE!',
  miss: null,
};
const CONFETTI = [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.waterBlue, COLOUR.mintGreen];

/** A word that pops in (a little oversize, settling), rises and fades. `big` is for the combo and the wave's end. */
export function popText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  message: string,
  hex: string,
  big = false,
): void {
  const text = scene.add
    .text(x, y, message, textStyle(big ? 'displayL' : 'displayM', hex, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setDepth(DEPTH)
    .setScale(0.4);
  scene.tweens.add({ targets: text, scale: big ? 1.15 : 1, duration: 140, ease: 'Back.Out' });
  const delay = big ? 700 : 260;
  const duration = big ? 800 : POP_MS;
  scene.tweens.add({
    targets: text,
    y: y - POP_RISE_PX,
    alpha: 0,
    delay,
    duration,
    onComplete: () => text.destroy(),
  });
  window.setTimeout(
    () => {
      if (text.active) text.destroy();
    },
    delay + duration + POP_HARD_GRACE_MS,
  );
}

/** A gold ring that swells and fades where something good landed. */
export function ringAt(scene: Phaser.Scene, x: number, y: number, scale = 1): void {
  const ring = addBaked(scene, FLYER_KEY.ring)
    .setPosition(x, y)
    .setDepth(DEPTH - 1)
    .setScale(0.3 * scale);
  scene.tweens.add({
    targets: ring,
    scale: 1.4 * scale,
    alpha: 0,
    duration: RING_MS,
    onComplete: () => ring.destroy(),
  });
}

/** A musician was hit: a splash, sparks and a ring. */
export function hitBurst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  pay: number,
  combo: number,
): void {
  spawnSplash(scene, x, y, COLOUR.waterBlue, DEPTH);
  if (!LOW_POWER) spawnSparks(scene, x, y);
  ringAt(scene, x, y, 0.8);
  popText(scene, x, y - 30, `+${pay}`, COLOUR_HEX.sunnyGold);
  if (combo >= 2) popText(scene, x + 40, y - 70, `x${combo}`, COLOUR_HEX.heatOrange, combo >= 4);
}

/** The sour dud was hit: a grey-green puff and a soft bonk (no red, nothing scary). */
export function bonk(scene: Phaser.Scene, x: number, y: number, cost: number): void {
  spawnSplash(scene, x, y, SOUR, DEPTH);
  popText(scene, x, y - 30, cost > 0 ? `BONK! -${cost}` : 'BONK!', COLOUR_HEX.softSlate);
}

/** A wave ended: its word, and for a good one confetti round the middle. */
export function waveEnd(scene: Phaser.Scene, x: number, y: number, result: WaveResult): void {
  const word = RESULT_WORDS[result];
  if (!word) return;
  popText(scene, x, y, word, result === 'perfect' ? COLOUR_HEX.sunnyGold : COLOUR_HEX.cloud, true);
  if (result === 'perfect' || result === 'cleared') {
    spawnConfetti(scene, x, y + 40, CONFETTI, DEPTH);
    if (result === 'perfect' && !LOW_POWER) spawnConfetti(scene, x, y + 40, CONFETTI, DEPTH);
  }
}

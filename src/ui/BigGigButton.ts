/**
 * One gig on the Worlds screen: a big round button a small finger cannot miss.
 * An open gig is a Cloud face, the one to play next is Sunny Gold and gently
 * pulses, and a gig not open yet is grey with a padlock; tapping it wobbles it
 * and starts nothing.
 */

import type Phaser from 'phaser';

import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { EASE } from '../utils/tween';
import { textStyle } from '../utils/typography';
import { attachPress, BUTTON_STYLE } from './Button';
import { drawLockIcon } from './icons';

export type BigGigLook = 'open' | 'next' | 'shut';

export interface BigGigButtonConfig {
  /** Centre of the face. */
  readonly x: number;
  readonly y: number;
  readonly diameter: number;
  /** Zero-based; the face shows `gig + 1`. */
  readonly gig: number;
  readonly look: BigGigLook;
  /** Called on a tap of an open gig. */
  readonly onPlay: () => void;
}

const LIP = 9;
const SHUT_FACE = 0xb9b7ad;
const SHUT_LIP_SHADE = 0.8;
const LOCK_FRACTION = 0.34;
const PULSE_SCALE = 1.08;
const PULSE_MS = 640;
const WOBBLE_PX = 7;
const WOBBLE_MS = 50;
const WOBBLE_REPEATS = 2;
const PASSED_LIP_SHADE = 0.8;
const NEXT_LIP_SHADE = 0.74;

/** Builds one gig button and returns its container. */
export function createBigGigButton(
  scene: Phaser.Scene,
  config: BigGigButtonConfig,
): Phaser.GameObjects.Container {
  const radius = config.diameter / 2;
  const shut = config.look === 'shut';
  const face = config.look === 'next' ? COLOUR.sunnyGold : shut ? SHUT_FACE : COLOUR.cloud;
  const lipShade =
    config.look === 'next' ? NEXT_LIP_SHADE : shut ? SHUT_LIP_SHADE : PASSED_LIP_SHADE;

  const base = scene.add.graphics();
  base.fillStyle(COLOUR.ink, BUTTON_STYLE.shadowAlpha);
  base.fillCircle(0, LIP + BUTTON_STYLE.shadowDrop, radius);
  base.fillStyle(shade(face, lipShade), 1);
  base.fillCircle(0, LIP, radius);
  base.lineStyle(BUTTON_STYLE.outlinePx, COLOUR.ink, 1);
  base.strokeCircle(0, LIP, radius);

  const faceGfx = scene.add.graphics();
  faceGfx.fillStyle(face, 1);
  faceGfx.fillCircle(0, 0, radius);
  if (!shut) {
    faceGfx.fillStyle(0xffffff, BUTTON_STYLE.highlightAlpha);
    faceGfx.fillEllipse(0, -radius * 0.42, radius * 1.3, radius * 0.6);
  }
  faceGfx.lineStyle(BUTTON_STYLE.outlinePx, COLOUR.ink, 1);
  faceGfx.strokeCircle(0, 0, radius);

  const label: Phaser.GameObjects.GameObject = (() => {
    if (shut) {
      const lock = scene.add.graphics();
      drawLockIcon(lock, config.diameter * LOCK_FRACTION, COLOUR.softSlate);
      return lock;
    }
    return scene.add
      .text(0, 0, String(config.gig + 1), textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.ink))
      .setOrigin(0.5);
  })();
  const faceBox = scene.add.container(0, 0, [faceGfx, label]);
  const container = scene.add.container(config.x, config.y, [base, faceBox]);
  container.setSize(config.diameter, config.diameter + LIP);

  if (config.look === 'next') {
    scene.tweens.add({
      targets: faceBox,
      scale: PULSE_SCALE,
      duration: PULSE_MS,
      ease: EASE.standardOut,
      yoyo: true,
      repeat: -1,
    });
  }

  const onClick = shut ? () => wobble(scene, container) : config.onPlay;
  attachPress(
    scene,
    container,
    { onClick },
    config.diameter,
    config.diameter + LIP,
    LIP / 2,
    (pressed) => faceBox.setY(pressed && !shut ? LIP - 2 : 0),
  );
  return container;
}

/** A small sideways shake: "not yet". */
function wobble(scene: Phaser.Scene, target: Phaser.GameObjects.Container): void {
  const rest = target.x;
  scene.tweens.add({
    targets: target,
    x: rest + WOBBLE_PX,
    duration: WOBBLE_MS,
    yoyo: true,
    repeat: WOBBLE_REPEATS,
    onComplete: () => target.setX(rest),
  });
}

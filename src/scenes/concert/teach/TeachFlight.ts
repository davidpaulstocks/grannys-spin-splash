/**
 * The flight after a first purchase: a string of sparkles (and the instrument's picture, when there
 * is one) flies from the button into the ghost seat's ring along a rising arc, ending in a burst.
 * Purely a flourish: nothing here touches the purchase.
 */

import type Phaser from 'phaser';

import { sparkle } from './teachArt';
import {
  FLIGHT_BURST_MS,
  FLIGHT_MS,
  FLIGHT_PICTURE_BOX,
  FLIGHT_SPARKLES,
  FLIGHT_STAGGER_MS,
  TEACH_DEPTH,
} from './teach.data';
import { flightPoint } from './teachRules';

interface Point {
  x: number;
  y: number;
}
const LIFT_SHARE = 0.25;

/** Plays one flight from `from` to `to`; `pictureKey` (a loaded texture) rides at the head of the string. */
export function playFlight(
  scene: Phaser.Scene,
  from: Point,
  to: Point,
  pictureKey: string | null,
): void {
  const lift = Math.hypot(to.x - from.x, to.y - from.y) * LIFT_SHARE;
  const track = { t: 0 };
  const sparks: Phaser.GameObjects.Image[] = [];
  for (let i = 0; i < FLIGHT_SPARKLES; i++) {
    const s = sparkle(scene).setDepth(TEACH_DEPTH).setPosition(from.x, from.y).setAlpha(0);
    sparks.push(s);
    scene.tweens.add({
      targets: s,
      delay: i * FLIGHT_STAGGER_MS,
      duration: FLIGHT_MS,
      alpha: { from: 1, to: 0.2 },
      scale: { from: 1.1, to: 0.5 },
      ease: 'Quad.easeIn',
      onUpdate: (tween) => {
        const p = flightPoint(from, to, tween.progress, lift);
        s.setPosition(p.x, p.y).setAngle(tween.progress * 180);
      },
      onComplete: () => s.destroy(),
    });
  }
  let picture: Phaser.GameObjects.Image | null = null;
  if (pictureKey && scene.textures.exists(pictureKey)) {
    picture = scene.add.image(from.x, from.y, pictureKey).setDepth(TEACH_DEPTH + 1);
    picture.setScale(FLIGHT_PICTURE_BOX / Math.max(picture.width, picture.height));
  }
  scene.tweens.add({
    targets: track,
    t: 1,
    duration: FLIGHT_MS,
    ease: 'Quad.easeInOut',
    onUpdate: () => {
      const p = flightPoint(from, to, track.t, lift);
      picture?.setPosition(p.x, p.y);
    },
    onComplete: () => {
      picture?.destroy();
      burst(scene, to);
    },
  });
}

/** A ring of sparkles opening where the flight lands. */
function burst(scene: Phaser.Scene, at: Point): void {
  const count = FLIGHT_SPARKLES;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const s = sparkle(scene).setDepth(TEACH_DEPTH).setPosition(at.x, at.y);
    scene.tweens.add({
      targets: s,
      x: at.x + Math.cos(angle) * 70,
      y: at.y + Math.sin(angle) * 70,
      alpha: 0,
      scale: 0.4,
      duration: FLIGHT_BURST_MS,
      ease: 'Quad.easeOut',
      onComplete: () => s.destroy(),
    });
  }
}

/**
 * What a seat bought off the target shows: the zone's toast (an icon and one word, held for 0.6 s),
 * a ring flash in the zone's colour, a gold burst for a bullseye, and the transform: the target's
 * rings spin outward and fade while the instrument grows in from the centre with a ring of light.
 * The newcomer's own seat celebration runs as before.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { spawnConfetti } from '../../../entities/waterParticle/splashVFX';
import { addBaked } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { BULLSEYE_FX as F, ZONE_LEVEL } from './bullseye.data';
import type { BullseyeZone } from './bullseyeRules';
import { bakeRing, bakeZoneIcon } from './TargetArt';

const WORDS: Record<BullseyeZone, string> = {
  bullseye: 'BULLSEYE!',
  great: 'GREAT!',
  good: 'GOOD!',
};
const HEX: Record<BullseyeZone, string> = {
  bullseye: COLOUR_HEX.sunnyGold,
  great: COLOUR_HEX.heatOrange,
  good: COLOUR_HEX.cloud,
};
const TINT: Record<BullseyeZone, number> = {
  bullseye: COLOUR.sunnyGold,
  great: COLOUR.heatOrange,
  good: COLOUR.waterBlue,
};

/** The toast: icon and word rise from `at` and hold; the ring flash and the sound go with it. */
export function zoneToast(
  scene: Phaser.Scene,
  at: { x: number; y: number },
  zone: BullseyeZone,
  radius: number,
): void {
  const text = scene.add
    .text(0, 0, WORDS[zone], textStyle('displayM', HEX[zone], COLOUR_HEX.ink))
    .setOrigin(0, 0.5);
  const icon = addBaked(scene, bakeZoneIcon(scene, zone, F.iconRadius));
  const width = F.iconRadius * 2 + F.toastIconGap + text.width;
  icon.setPosition(-width / 2 + F.iconRadius, 0);
  text.setPosition(-width / 2 + F.iconRadius * 2 + F.toastIconGap, 0);
  const toast = scene.add
    .container(at.x, at.y - radius, [icon, text])
    .setDepth(F.depth)
    .setScale(0.4);
  scene.tweens.add({
    targets: toast,
    scale: zone === 'bullseye' ? 1.2 : 1,
    duration: 160,
    ease: 'Back.Out',
  });
  scene.tweens.add({
    targets: toast,
    y: at.y - radius - F.toastRisePx * 0.35,
    alpha: 0,
    delay: F.toastHoldMs,
    duration: F.toastFadeMs,
    onComplete: () => toast.destroy(),
  });
  flash(scene, at, radius, TINT[zone]);
  if (zone === 'bullseye')
    spawnConfetti(scene, at.x, at.y, [COLOUR.sunnyGold, COLOUR.cloud], F.depth);
  audioOrchestra.accent('combo', ZONE_LEVEL[zone]);
}

/** A ring in the zone's colour that swells and fades round the target. */
function flash(
  scene: Phaser.Scene,
  at: { x: number; y: number },
  radius: number,
  colour: number,
): void {
  const ring = addBaked(scene, bakeRing(scene, radius, F.lightPx, colour))
    .setPosition(at.x, at.y)
    .setDepth(F.depth - 1);
  scene.tweens.add({
    targets: ring,
    scale: F.flashGrow,
    alpha: 0,
    duration: F.flashMs,
    ease: 'Quad.easeOut',
    onComplete: () => ring.destroy(),
  });
}

/**
 * The target folds into the musician: its rings spin outward and fade, a ring of light swells, and
 * the instrument (`picture`, when it has one) grows in from the centre with a bounce, holds, fades
 * as the newcomer takes the seat.
 */
export function transform(
  scene: Phaser.Scene,
  at: { x: number; y: number },
  radius: number,
  targetImageKey: string,
  picture: string | null,
): void {
  const rings = addBaked(scene, targetImageKey)
    .setPosition(at.x, at.y)
    .setDepth(F.depth - 2);
  scene.tweens.add({
    targets: rings,
    scale: F.spinGrow,
    angle: F.spinDeg,
    alpha: 0,
    duration: F.spinMs,
    ease: 'Quad.easeOut',
    onComplete: () => rings.destroy(),
  });
  const light = addBaked(scene, bakeRing(scene, radius, F.lightPx, COLOUR.cloud))
    .setPosition(at.x, at.y)
    .setDepth(F.depth - 1);
  scene.tweens.add({
    targets: light,
    scale: F.lightGrow,
    alpha: 0,
    duration: F.lightMs,
    ease: 'Quad.easeOut',
    onComplete: () => light.destroy(),
  });
  if (!picture || !scene.textures.exists(picture)) return;
  const image = scene.add.image(at.x, at.y, picture).setDepth(F.depth - 1);
  const fit = Math.min(
    (radius * F.pictureShare) / image.width,
    (radius * F.pictureShare) / image.height,
  );
  image.setScale(0);
  scene.tweens.add({
    targets: image,
    scale: fit,
    duration: F.pictureInMs,
    ease: 'Back.Out',
    onComplete: () =>
      scene.tweens.add({
        targets: image,
        alpha: 0,
        delay: F.pictureHoldMs,
        duration: F.pictureOutMs,
        onComplete: () => image.destroy(),
      }),
  });
}

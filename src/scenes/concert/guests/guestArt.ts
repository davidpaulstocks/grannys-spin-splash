/** The guest stars' drawn parts, each baked once into a texture: the spotlight beam, the gold wash, the star badge and the photo frame. */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const BEAM_KEY = 'guest-beam';
export const WASH_KEY = 'guest-wash';
export const BADGE_KEY = 'guest-badge';
export const PHOTO_KEY = 'guest-photo';

const BEAM_HALF_W = 60;
const BEAM_HALF_H = 100;
const BEAM_STRIPS = 20;
const BADGE_HALF = 26;
const BADGE_POINTS = 5;
const BADGE_OUTER = 22;
const BADGE_INNER = 9;
const PHOTO_HALF = 40;
const PHOTO_BORDER = 6;
const OUTLINE = 3;

/** A star of `points` points centred on (0, 0), as a flat list of corners. */
export function starCorners(
  points: number,
  outer: number,
  inner: number,
): { x: number; y: number }[] {
  return Array.from({ length: points * 2 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outer : inner;
    return { x: Math.cos(angle) * r, y: Math.sin(angle) * r };
  });
}

/** Bakes whatever of the four parts the scene does not already hold. */
export function bakeGuestArt(scene: Phaser.Scene): void {
  // A beam that is narrow and bright at the top and wide and faint at the bottom.
  bakeGraphicsRect(scene, BEAM_KEY, BEAM_HALF_W, BEAM_HALF_H, (g) => {
    const strip = (BEAM_HALF_H * 2) / BEAM_STRIPS;
    for (let i = 0; i < BEAM_STRIPS; i++) {
      const t = i / BEAM_STRIPS;
      const half = 14 + (BEAM_HALF_W - 14) * t;
      g.fillStyle(0xffffff, 0.55 * (1 - t * 0.7));
      g.fillRect(-half, -BEAM_HALF_H + i * strip, half * 2, strip + 1);
    }
  });
  bakeGraphicsRect(scene, WASH_KEY, 8, 8, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillRect(-8, -8, 16, 16);
  });
  bakeGraphicsRect(scene, BADGE_KEY, BADGE_HALF, BADGE_HALF, (g) => {
    const corners = starCorners(BADGE_POINTS, BADGE_OUTER, BADGE_INNER);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.lineStyle(OUTLINE, COLOUR.ink, 1);
    g.fillPoints(corners, true);
    g.strokePoints(corners, true, true);
  });
  // The signed photo's frame: a white card with a gold star in its corner (the guest's picture goes inside).
  bakeGraphicsRect(scene, PHOTO_KEY, PHOTO_HALF, PHOTO_HALF, (g) => {
    g.fillStyle(COLOUR.cloud, 1);
    g.lineStyle(OUTLINE, COLOUR.ink, 1);
    g.fillRoundedRect(-PHOTO_HALF, -PHOTO_HALF, PHOTO_HALF * 2, PHOTO_HALF * 2, 8);
    g.strokeRoundedRect(-PHOTO_HALF, -PHOTO_HALF, PHOTO_HALF * 2, PHOTO_HALF * 2, 8);
    g.fillStyle(COLOUR.softSlate, 0.25);
    g.fillRect(
      -PHOTO_HALF + PHOTO_BORDER,
      -PHOTO_HALF + PHOTO_BORDER,
      (PHOTO_HALF - PHOTO_BORDER) * 2,
      (PHOTO_HALF - PHOTO_BORDER) * 2,
    );
  });
}

/** Takes the guest textures off the scene. */
export function removeGuestArt(scene: Phaser.Scene): void {
  for (const key of [BEAM_KEY, WASH_KEY, BADGE_KEY, PHOTO_KEY])
    if (scene.textures.exists(key)) scene.textures.remove(key);
}

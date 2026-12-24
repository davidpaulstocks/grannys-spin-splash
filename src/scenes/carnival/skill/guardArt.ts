/**
 * The boss's guard as a real shield (owner, 2026-12-24: the grey riveted disc "looks a bit crap... I
 * don't know what it means"): the painted knight's shield (`visitors/knight_shield.webp`, fetched when a
 * boss arrives) held over his weak point, with a baked pot-lid shield standing in until it is in; and a
 * baked "clang" star where a quick lob bounces off it. docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';

export const GUARD_ART = {
  /** The baked stand-in: a steel pot-lid shield with a gold rim and a gold knob. */
  lid: 'skill-shield',
  /** The clang: a white star with an ink rim and a gold heart. */
  clang: 'skill-clang',
} as const;

/** The baked shield's radius and the clang's, logical px. */
export const SHIELD_R = 60;
export const CLANG_R = 40;

const PAINTED = SPRITE_KEYS.visitor('knight_shield');
const PAINTED_PATH = SPRITE_KEYS.visitorPath('knight_shield');

function starPts(r: number, inner: number, n: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr });
  }
  return pts;
}

/** Bakes the stand-in shield and the clang (idempotent) and starts fetching the painted shield. */
export function prepareGuardArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, GUARD_ART.lid, SHIELD_R + 8, (g) => {
    const steel = 0xc9d2dd;
    g.fillStyle(COLOUR.ink, 0.3).fillCircle(4, 6, SHIELD_R);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, SHIELD_R);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, SHIELD_R - 6);
    g.fillStyle(shade(COLOUR.sunnyGold, 0.75), 1).fillCircle(2, 3, SHIELD_R - 14);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, SHIELD_R - 16);
    g.fillStyle(steel, 1).fillCircle(0, 0, SHIELD_R - 20);
    g.fillStyle(shade(steel, 0.82), 1).fillEllipse(8, 12, SHIELD_R * 1.1, SHIELD_R * 0.9);
    g.fillStyle(steel, 1).fillCircle(-3, -3, SHIELD_R - 26);
    g.fillStyle(0xffffff, 0.85).fillEllipse(-16, -20, 30, 14);
    // The knob in the middle, a gold boss.
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 17);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 12);
    g.fillStyle(0xffffff, 0.8).fillCircle(-4, -4, 4);
  });
  bakeGraphics(scene, GUARD_ART.clang, CLANG_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPts(CLANG_R, 0.42, 6), true);
    g.fillStyle(0xffffff, 1).fillPoints(starPts(CLANG_R - 6, 0.4, 6), true);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, CLANG_R * 0.28);
  });
  loadPictures(scene, [{ key: PAINTED, path: PAINTED_PATH }], () => undefined);
}

/** The shield's texture and its radius in that texture's px: the painted one once it is in. */
export function shieldTexture(scene: Phaser.Scene): { key: string; r: number; baked: boolean } {
  if (scene.textures.exists(PAINTED)) {
    const f = scene.textures.getFrame(PAINTED);
    // The painted shield fills about 92% of its square.
    return { key: PAINTED, r: Math.max(f.width, f.height) * 0.46, baked: false };
  }
  return { key: GUARD_ART.lid, r: SHIELD_R, baked: true };
}

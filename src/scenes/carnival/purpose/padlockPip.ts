/**
 * The padlock pictures the purpose draws: the painted premium padlock, Gold and whole while it is locked
 * (owner, 2026-12-25: a padlock that turned gold as it broke read as a lock being added), Open once
 * broken, or a baked stand-in when it is not loaded. A broken padlock is normally not drawn at all: it
 * smashes and is gone.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { PADLOCK_ART } from '../goal/padlockPictures';

const BAKED = { shut: 'purpose_lock_shut', open: 'purpose_lock_open' } as const;
const HALF = 30;

function bake(scene: Phaser.Scene, key: string, body: number, open: boolean): void {
  bakeGraphics(scene, key, HALF, (g) => {
    g.lineStyle(7, COLOUR.ink, 1);
    g.beginPath();
    const lift = open ? -9 : 0;
    g.arc(open ? -4 : 0, -6 + lift, 12, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-20, -6, 40, 32, 8);
    g.fillStyle(body, 1).fillRoundedRect(-16, -2, 32, 24, 6);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 7, 4).fillRect(-2, 7, 4, 9);
  });
}

/** The key of a padlock picture: locked (whole, gold) or broken (open), painted when it can be. */
export function lockKey(scene: Phaser.Scene, broken: boolean): string {
  const painted = broken ? PADLOCK_ART.open : PADLOCK_ART.gold;
  if (scene.textures.exists(painted)) return painted;
  const key = broken ? BAKED.open : BAKED.shut;
  bake(scene, key, broken ? 0x9aa0b4 : COLOUR.sunnyGold, broken);
  return key;
}

/** Sizes `img` so its height is `h` px. */
export function fitHeight(img: Phaser.GameObjects.Image, h: number): void {
  img.setScale(h / Math.max(1, img.height));
}

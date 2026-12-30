/** The way the last throw went: after a miss it stands for a second and a half as a faint line of dots, so the next one can be corrected. Never while the boss winds up. */

import Phaser from 'phaser';

import { setDebugHook } from '../../../../utils/debugHook';
import type { Bolt } from '../../controls/fire.types';
import { beadPic } from '../../controls/aim/aimArt';
import { beadBucket } from '../../controls/aim/aimLookRules';
import { oneBombNow } from '../../onebomb/onebombRules';
import type { ScenePieces } from '../../sceneHosts';
import { LAST_SHOT } from './miss.data';
import { dotsAlong, lastShot, lineAlpha, missFeelOn } from './missRules';

/** The scene's own piece this reads (protected there). */
interface Probe {
  _pieces(): ScenePieces;
}

export function attachLastShot(scene: Phaser.Scene): void {
  lastShot.missed = null;
  if (!oneBombNow() || !missFeelOn()) return;
  const p = (scene as unknown as Probe)._pieces();
  const dots = Array.from({ length: LAST_SHOT.dots }, () =>
    scene.add
      .image(0, 0, beadPic(scene, LAST_SHOT.nearPx).key)
      .setDepth(LAST_SHOT.depth)
      .setVisible(false),
  );
  let path: { x: number; y: number }[] = [];
  let of: Bolt | null = null;
  let left = 0;
  let ms = Infinity;
  let shown = 0;
  const missed = (): void => {
    const line = dotsAlong(path);
    shown = line.length;
    line.forEach((d, i) => {
      const pic = beadPic(scene, beadBucket(d.r));
      dots[i]
        ?.setTexture(pic.key)
        .setScale((pic.scale * d.r) / beadBucket(d.r))
        .setPosition(d.x, d.y);
    });
    ms = 0;
  };
  lastShot.missed = missed;
  const after = (_t: number, dt: number): void => {
    const b = p.fire()._bolts.find((v) => v.alive && !v.held) ?? null;
    // A bolt's place in the pool is used again: its way left has grown, so this is the next throw.
    if (b && (b !== of || b.left > left)) path = [];
    if (b) {
      path.push({ x: b.img.x, y: b.img.y });
      left = b.left;
    }
    of = b;
    ms += dt;
    const a = lineAlpha(ms, (p.boss()?.atk.tell ?? 0) > 0);
    dots.forEach((d, i) => d.setVisible(a > 0 && i < shown).setAlpha(a));
  };
  const E = Phaser.Scenes.Events;
  scene.events.on(E.POST_UPDATE, after);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.POST_UPDATE, after);
    if (lastShot.missed === missed) lastShot.missed = null;
  });
  setDebugHook('__lastshot', () => ({
    ms,
    shown: dots.filter((d) => d.visible).length,
    alpha: dots[0]?.visible ? dots[0].alpha : 0,
  }));
}

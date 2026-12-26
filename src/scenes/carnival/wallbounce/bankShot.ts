/**
 * The bank shot: a creature hit by a bomb that has bounced off a side pays `WALL.bankPayMul` times
 * (at most `WALL.bankCapPerWave` times a wave, never on a boss) and shows a small gold ricochet stamp.
 * Wraps the blaster host's hit route, so the scene needs one changed line (`sceneHosts.fireHost`).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { Bolt, Hittable } from '../controls/fire.types';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalState } from '../carnivalState';
import type { TargetField } from '../TargetField';
import { bakeWallArt, WALL_ART } from './wallArt';
import { isBankShot, waveKey } from './wallRules';
import { WALL } from './wallBounce.data';
import { featUsed } from '../../../systems/funnelFeat';

const STAMP_DEPTH = 88;
const STAMP_RISE_PX = 46;
const STAMP_LIFT_PX = 70;
/** The stamp's size against its baked size (it must read over a burst of water). */
const STAMP_SCALE = 1.5;

/** What the bank shot reads off the scene. */
export interface BankPieces {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly placeId: string;
  field(): TargetField;
  hits(): CarnivalHits;
}

const stamps = new WeakMap<Phaser.Scene, Phaser.GameObjects.Image[]>();

/** Runs hit `run` for bolt `b` reaching `h`; a bank shot pays more for the length of it and is stamped. */
export function bankShot(p: BankPieces, h: Hittable, b: Bolt, run: () => void): void {
  if ((b.walls ?? 0) <= 0 || h.kind !== 'target') return run();
  const t = p.field().list.find((q) => q.id === h.id);
  if (!t || t.isBoss || t.state !== 'live' || !isBankShot(b, h, false, waveKey(p.placeId, p.state)))
    return run();
  const hits = p.hits();
  const before = hits.payScale;
  hits.payScale = before * WALL.bankPayMul;
  try {
    run();
  } finally {
    hits.payScale = before;
  }
  stamp(p.scene, h.x, h.y - STAMP_LIFT_PX);
  featUsed('bounce');
}

/** The gold ricochet stamp at (x, y): it pops, rises a little and fades (three pooled a scene). */
function stamp(scene: Phaser.Scene, x: number, y: number): void {
  let pool = stamps.get(scene);
  if (!pool) {
    bakeWallArt(scene);
    pool = [0, 1, 2].map(() =>
      scene.add.image(0, 0, WALL_ART.stamp).setDepth(STAMP_DEPTH).setVisible(false),
    );
    stamps.set(scene, pool);
    scene.events.once('shutdown', () => stamps.delete(scene));
  }
  const s = pool.find((q) => !q.visible) ?? pool[0];
  if (!s) return;
  scene.tweens.killTweensOf(s);
  s.setPosition(x, y)
    .setVisible(true)
    .setAlpha(1)
    .setScale(BAKED_SCALE * 0.5);
  scene.tweens.add({ targets: s, scale: BAKED_SCALE * STAMP_SCALE, duration: 160, ease: 'Back.Out' });
  scene.tweens.add({
    targets: s,
    y: y - STAMP_RISE_PX,
    alpha: 0,
    delay: 220,
    duration: WALL.stampMs - 220,
    ease: 'Quad.In',
    onComplete: () => s.setVisible(false),
  });
}

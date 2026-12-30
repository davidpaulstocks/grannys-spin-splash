/**
 * Starts the charge blast's look and pay for a one-bomb scene (one line in `attachOneBomb`): a gold glow
 * under the super bomb in the air, its pay raised while it is up and a moment after, and at the landing
 * big rings, droplets and a kick. The bomb's size and splash are set where it leaves the muzzle (`superBolt`).
 */

import Phaser from 'phaser';

import { gardenSound } from '../../../audio/garden/gardenSound';
import { setDebugHook } from '../../../utils/debugHook';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { lightFx } from '../../../systems/lightFx';
import * as poki from '../../../poki';
import type { Bolt } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import { drawRadius } from '../projlook/lookRules';
import type { ScenePieces } from '../sceneHosts';
import { SUPER } from './superbomb.data';
import { attachBigCharge } from '../bigcharge/attachBigCharge';
import { attachBigFire } from '../bigfire/attachBigFire';
import { bigOn } from '../bigcharge/bigRules';
import { superPayMul } from './superRules';
import { isSuperBolt, superCharge, superInFlight, superLanded, sinceSuperLand } from './superState';

export function attachSuper(
  scene: Phaser.Scene,
  p: Pick<ScenePieces, 'fx' | 'hits' | 'fire' | 'state' | 'boss'>,
  bolts: () => readonly Bolt[],
): void {
  superCharge.reset();
  bakeGraphics(scene, SUPER.glowKey, SUPER.glowBakePx, (g) => {
    for (let i = 0; i < 8; i++)
      g.fillStyle(0xffffff, 0.12).fillCircle(0, 0, SUPER.glowBakePx * (1 - i / 10));
  });
  const glow = scene.add
    .image(0, 0, SUPER.glowKey)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setTint(SUPER.tint)
    .setDepth(SUPER.depth)
    .setVisible(false);
  const big = bigOn() ? attachBigCharge(scene, p, bolts) : null;
  attachBigFire(scene, p);
  let landed = 0;
  let paid = false;
  const live = depthFire.live;
  const prev = live?.onLand ?? null;
  if (live)
    live.onLand = (b, f, u) => {
      prev?.(b, f, u);
      if (!isSuperBolt(b)) return;
      superLanded(b);
      gardenSound.superBoom();
      landed++;
      if (big) {
        big(b);
        return poki.measure('charge', 'super', 'land');
      }
      const fx = p.fx();
      for (let i = 0; i < SUPER.rings; i++)
        scene.time.delayedCall(i * 110, () => fx.ring(b.x, b.y, 1.6 + i * 0.7, SUPER.tint));
      fx.splash(b.x, b.y, SUPER.droplets, 1.8, SUPER.tint);
      if (!lightFx()) scene.cameras.main.shake(SUPER.shake[0], SUPER.shake[1]);
      poki.measure('charge', 'super', 'land');
    };
  const after = (): void => {
    const hits = p.hits();
    const up = superInFlight();
    const mul = superPayMul(up, sinceSuperLand());
    if (mul > 1) {
      if (!paid) {
        paid = true;
        hits.payScale *= mul;
      }
    } else if (paid) {
      paid = false;
      hits.payScale /= SUPER.payMul;
    }
    const b = up ? bolts().find((q) => q.alive && isSuperBolt(q)) : undefined;
    if (!b || big) return void glow.setVisible(false);
    const t = scene.time.now;
    glow
      .setVisible(b.img.visible)
      .setPosition(b.img.x, b.img.y)
      .setAlpha(SUPER.glowAlpha * (0.8 + 0.2 * Math.sin(t / 70)))
      .setScale(((drawRadius(b.size) * SUPER.glowRadii) / SUPER.glowBakePx) * BAKED_SCALE);
  };
  const E = Phaser.Scenes.Events;
  scene.events.on(E.POST_UPDATE, after);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.POST_UPDATE, after);
    glow.destroy();
    superCharge.reset();
    if (live && live.onLand !== prev) live.onLand = prev;
  });
  setDebugHook('__superBomb', () => ({
    share: superCharge.share,
    charged: superCharge.charged,
    landed,
    flying: superInFlight(),
  }));
}

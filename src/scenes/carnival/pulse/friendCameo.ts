/**
 * The cameo friend: one of the freed friends runs across the field in a few hops, landing on up to three
 * creatures, each popped with a splash (through the scene's own hit route, at the cameo's pay share).
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { Bolt } from '../controls/fire.types';
import type { CarnivalTarget } from '../CarnivalTarget';
import { withShot } from '../impact/hitFreeze';
import { routeBolt, type ScenePieces } from '../sceneHosts';
import { singerPicture } from '../win/winKeys';
import { SURPRISE_PAY } from './pulse.data';

const WATER = 0x7fd0ff;
/** In front of the creatures (10), behind the golden creature (12.5). */
const DEPTH = 12.2;

/** Runs the cameo of the friend of `placeId`; false when its picture is not in. */
export function runCameo(scene: Phaser.Scene, p: ScenePieces, placeId: string): boolean {
  const key = singerPicture(placeId).key;
  if (!scene.textures.exists(key)) return false;
  const fromLeft = Math.random() < 0.5;
  const midY = view.top + view.height * 0.4;
  const picks = p
    .field()
    .list.filter((t) => t.state === 'live' && t.solid && !t.isBoss && t.def.kind !== 'singer')
    .sort((a, b) => Math.abs(a.y - midY) - Math.abs(b.y - midY))
    .slice(0, SURPRISE_PAY.friendPops)
    .sort((a, b) => (fromLeft ? a.x - b.x : b.x - a.x));
  const img = scene.add.image(0, 0, key).setDepth(DEPTH).setOrigin(0.5, 0.9);
  const h = view.portrait ? 190 : 150;
  const base = h / Math.max(1, img.height);
  img.setScale(base).setFlipX(!fromLeft);
  const y0 = picks[0]?.y ?? midY;
  const endX = fromLeft ? view.right + 90 : view.left - 90;
  img.setPosition(fromLeft ? view.left - 90 : view.right + 90, y0 + h * 0.4);
  const legs: { x: number; y: number; t: CarnivalTarget | null }[] = [
    ...picks.map((t) => ({ x: t.x, y: t.y + h * 0.4, t })),
    { x: endX, y: (picks[picks.length - 1]?.y ?? y0) + h * 0.4, t: null },
  ];
  const leg = SURPRISE_PAY.friendRunMs / legs.length;
  const run = (i: number): void => {
    const l = legs[i];
    if (!l || !img.scene) {
      img.destroy();
      return;
    }
    scene.tweens.add({ targets: img, x: l.x, y: l.y, duration: leg, ease: 'Sine.InOut' });
    scene.tweens.add({
      targets: img,
      scaleY: base * 1.14,
      scaleX: base * 0.92,
      duration: leg / 2,
      yoyo: true,
      ease: 'Quad.Out',
    });
    scene.time.delayedCall(leg, () => {
      if (l.t) popBy(p, l.t);
      run(i + 1);
    });
  };
  run(0);
  return true;
}

/** The friend reached `t`: it pops with a splash. */
function popBy(p: ScenePieces, t: CarnivalTarget): void {
  if (t.state !== 'live') return;
  const fx = p.fx();
  fx.splash(t.x, t.y, 10, 1.1, WATER);
  fx.ring(t.x, t.y, 0.9, 0xffc93c);
  t.shield = 0;
  t.hp = Math.min(t.hp, 0.001);
  const hits = p.hits();
  const was = hits.payScale;
  hits.payScale = was * SURPRISE_PAY.friendPayScale;
  const bolt = {
    angle: -Math.PI / 2,
    prevX: t.x,
    prevY: t.y + 40,
    x: t.x,
    y: t.y,
    left: 0,
    perfect: false,
    press: false,
    size: 1,
    pierce: 0,
    ricochets: 0,
    hits: new Set<number>(),
  } as unknown as Bolt;
  const h = { id: t.id, kind: 'target' as const, x: t.x, y: t.y, r: t.hitRadius, ref: t };
  try {
    withShot('none', () => routeBolt(p, h, bolt, t.hitRadius * 0.5, t.x, t.y));
  } finally {
    hits.payScale = was;
  }
}

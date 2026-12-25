/**
 * A level-up's wash: from the big icon a ring of water runs out across the field, a white flash and a
 * camera kick as it starts (neither in light mode), and every creature pops as the ring reaches it,
 * nearest first, with its ordinary one-hit exit, paying its coins. Never the boss, the band or anything
 * already leaving (`waveWashRules.washable`). One baked ring picture.
 */

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import { WASH } from '../waves/waveWash.data';
import { washGold, washable } from '../waves/waveWashRules';
import { heldForLesson } from '../charge/packGuard';
import { LEVEL_WASH } from './level.data';
import { washRingKey } from './levelIconArt';
import { rippleDelays, rippleReach } from './levelWashRules';

const RING_R = 160;

interface Queued {
  readonly t: CarnivalTarget;
  left: number;
}

export class LevelWash {
  private _queue: Queued[] = [];

  constructor(private readonly _p: ScenePieces) {}

  /** Creatures waiting for the water. */
  get pending(): number {
    return this._queue.length;
  }

  /** Starts the ring from (x, y) in `delayMs` (world ms), taking everything washable now. */
  start(x: number, y: number, delayMs: number): void {
    const list = this._p
      .field()
      .list.filter(
        (t) =>
          !heldForLesson(t) &&
          washable({ alive: t.alive, state: t.state, isBoss: t.isBoss, kind: t.def.kind, x: t.x }),
      );
    const origin = { x, y };
    const delays = rippleDelays(list, origin, LEVEL_WASH.speedPxS, LEVEL_WASH.maxMs);
    this._queue = list.map((t, i) => ({ t, left: delayMs + (delays[i] ?? 0) }));
    this._ring(origin, delayMs);
  }

  /** Pops each creature as the ring reaches it. */
  update(dtMs: number): void {
    if (this._queue.length === 0) return;
    const rest: Queued[] = [];
    for (const q of this._queue) {
      q.left -= dtMs;
      if (q.left > 0) rest.push(q);
      else this._wash(q.t);
    }
    this._queue = rest;
  }

  private _wash(t: CarnivalTarget): void {
    if (!t.alive || t.state !== 'live') return;
    const p = this._p;
    const gold = washGold(t.def.gold, t.loot);
    t.loot = 0;
    if (gold > 0) p.hits().pay(gold, t.x, t.y, false);
    p.fx().splash(t.x, t.y, WASH.droplets, 1.2);
    p.fx().ring(t.x, t.y, 0.9, COLOUR.waterBlue);
    t.pop('pop', 1, 0);
  }

  private _ring(origin: { x: number; y: number }, delayMs: number): void {
    const s = this._p.scene;
    const reach = rippleReach(origin, {
      left: view.left,
      right: view.right,
      top: view.top,
      bottom: playBottom(),
    });
    const ms = Math.min(LEVEL_WASH.maxMs, (reach / LEVEL_WASH.speedPxS) * 1000);
    const img = s.add
      .image(origin.x, origin.y, washRingKey(s, RING_R))
      .setScale(0)
      .setAlpha(0.95)
      .setDepth(LEVEL_WASH.depth);
    s.tweens.add({
      targets: img,
      scale: (reach / RING_R) * BAKED_SCALE,
      alpha: 0,
      delay: delayMs,
      duration: ms + 120,
      ease: 'Quad.easeOut',
      onComplete: () => img.destroy(),
    });
    s.time.delayedCall(delayMs, () => {
      this._p.fx().kick(true);
      if (lightFx()) return;
      const flash = s.add
        .image((view.left + view.right) / 2, view.top + view.height / 2, '__WHITE')
        .setDisplaySize(view.width + 40, view.height + 40)
        .setTint(COLOUR.cloud)
        .setAlpha(LEVEL_WASH.flash)
        .setDepth(LEVEL_WASH.depth + 30);
      s.tweens.add({
        targets: flash,
        alpha: 0,
        duration: LEVEL_WASH.flashMs,
        ease: 'Quad.easeOut',
        onComplete: () => flash.destroy(),
      });
    });
  }
}

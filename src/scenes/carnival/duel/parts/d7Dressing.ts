/** Package D7 of the duel: the once-ever lesson, what each villain's own thing does to him when it comes back, and the count of the try for the funnel. */

import type Phaser from 'phaser';

import { playRecipe } from '../../ammo/ammoSound';
import { POP_SOUND } from '../../ammo/ammoSounds.data';
import type { CameBackId, PopId } from '../../ammo/ammo.types';
import { AMMO_BACK, AMMO_IDS } from '../../ammo/bossAmmo.data';
import { activeJeopardy } from '../../jeopardy/jeopardyRuntime';
import { winHost } from '../../win/winHost';
import { CAME_BACK_BITS, cameBackAt } from '../cameBack';
import type { DuelEvent, DuelHost, DuelPart, DuelPartMaker } from '../duel.types';
import { DuelCount } from '../DuelCount';
import { ReturnTeach } from '../ReturnTeach';

/** Over his body and hurt pose, under the hint hand and the words. */
const DEPTH = 23;
/** His thing on his face against its size as he throws it, and its sound under the bonk. */
const SIZE = 1.5;
const POP_LEVEL = 0.8;
/** The bomb of a villain with no painted thing of his own. */
const PLAIN: readonly [CameBackId, PopId] = ['splat', 'poof'];

class Dressing implements DuelPart {
  private readonly _teach: ReturnTeach;
  private readonly _count: DuelCount;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _how: CameBackId;
  private readonly _pop: PopId;
  /** Into the come-back, ms (Infinity: none). */
  private _ms = Infinity;
  private _side = 1;

  constructor(private readonly _d: DuelHost) {
    const { h, pool, boss, placeId } = _d;
    this._teach = new ReturnTeach(h.scene, placeId, winHost(h.scene).state);
    this._count = new DuelCount(
      placeId,
      () => activeJeopardy()?.carry.koInWorld ?? 0,
      () => boss.beaten,
    );
    const id = AMMO_IDS.find((a) => a === pool.def.id);
    [this._how, this._pop] = id ? AMMO_BACK[id] : PLAIN;
    this._img = h.scene.add.image(0, 0, pool.texture).setDepth(DEPTH).setVisible(false);
  }

  on(e: DuelEvent): void {
    this._teach.tell(e);
    this._count.on(e);
    if (e.type === 'struck' && e.q.kind === 'throw') this._land();
    else if (e.type === 'cancel' || e.type === 'over') this._away();
  }

  private _land(): void {
    const { boss, pool } = this._d;
    const w = boss.weakNow();
    this._ms = 0;
    this._side = -this._side;
    pool.bits.burst(pool.def.trail, w.x, w.y, CAME_BACK_BITS[this._how], 1);
    playRecipe(POP_SOUND[this._pop], POP_LEVEL);
    this._pose();
  }

  update(dt: number): void {
    this._teach.update(this._d.h.scene.game.loop.delta);
    if (this._ms === Infinity) return;
    this._ms += dt * 1000;
    this._pose();
  }

  private _pose(): void {
    const { boss, pool } = this._d;
    const p = cameBackAt(this._how, this._ms, this._side);
    if (!p) return this._away();
    const w = boss.weakNow();
    const px = pool.def.sizePx * SIZE;
    const f = this._img.frame;
    const unit = px / Math.max(1, f.width, f.height);
    this._img
      .setVisible(true)
      .setPosition(w.x + p.dx * px, w.y + p.dy * px)
      .setScale(unit * p.sx, unit * p.sy)
      .setRotation(p.rot)
      .setAlpha(p.alpha);
  }

  private _away(): void {
    this._ms = Infinity;
    this._img.setVisible(false);
  }

  destroy(): void {
    this._teach.stop();
    this._img.destroy();
  }
}

export const dressingPart: DuelPartMaker | null = (host) => new Dressing(host);

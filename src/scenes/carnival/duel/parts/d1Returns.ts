/**
 * Package D1 of the duel, the return: his pose, the gold thing leaving his hand, what a hit on it does and
 * its way back into his face. What the hit feels and sounds like is D6's; his daze is D2's.
 */

import { view } from '../../../../utils/view';
import { FLOOR_UP_PX, handsPoint, planFlight } from '../../ammo/ammoRules';
import type { Pt } from '../../ammo/ammo.types';
import { activeJeopardy } from '../../jeopardy/jeopardyRuntime';
import { worldNumber } from '../../jeopardy/jeopardyRules';
import type { DuelEvent, DuelHost, DuelPart, DuelPartMaker } from '../duel.types';
import type { DuelFight } from '../DuelFight';
import { GoldRim } from '../goldRim';
import { DECOY, GOLD, GOLD_HANG_PX, LATE_POSE_SHARE, RINGS } from '../return.data';
import { Returnable } from '../Returnable';
import { ReturnFlight } from '../ReturnFlight';
import { goldAfter } from '../returnRules';

class Returns implements DuelPart {
  private readonly _rim: GoldRim;
  private readonly _thing: Returnable;
  private readonly _back: ReturnFlight;

  constructor(
    private readonly _d: DuelHost,
    private readonly _fight: DuelFight,
  ) {
    const { h, pool, boss } = _d;
    this._rim = new GoldRim(h.scene, pool.texture);
    this._thing = new Returnable(pool, _fight, this._rim);
    this._back = new ReturnFlight(h.scene, pool.texture, this._rim, () => boss.weakNow());
  }

  on(e: DuelEvent): void {
    if ('q' in e && e.q.kind !== 'throw') return;
    const { atk } = this._d.boss;
    if (e.type === 'windup')
      atk.duelWindup(e.ms, this._fight.plan.movesInWindup ? LATE_POSE_SHARE : 1);
    else if (e.type === 'flight') this._throw(e.ms);
    else if (e.type === 'returned') this._return(e.ms, e.perfect);
    else if (e.type === 'struck') this._struck();
    else if (e.type === 'landed') this._thing.drop();
    else if (e.type === 'cancel' || e.type === 'over') {
      atk.duelRest();
      this._thing.drop();
      this._back.stop();
    }
  }

  update(dt: number): void {
    if (this._thing.on) this._thing.update(dt, this._fight.goldLeftMs);
    this._back.update(dt);
  }

  private _throw(ms: number): void {
    const { h, moves, boss } = this._d;
    const j = activeJeopardy();
    const handsNow = (): Pt => handsPoint(j?.grannyX() ?? h.aimPoint().x, view.bottom);
    const hands = handsNow();
    boss.atk.duelThrow();
    const hand = moves.handAt(0);
    const box = boss.atk.box();
    const lineY = Math.min(box.lineY, h.aimPoint().y - GOLD_HANG_PX);
    this._thing.throwIt(hand, handsNow, ms, { ...box, lineY });
    // With hearts off every missile costs coins, so then nothing flies but the gold one.
    if (this._fight.plan.decoys && j) this._decoys(hand, hands, ms);
  }

  /** The small pale ones: they fall wide on both sides of her and cost nothing. */
  private _decoys(hand: Pt, hands: Pt, ms: number): void {
    const { pool, boss, placeId } = this._d;
    const box = boss.atk.box();
    for (let i = 0; i < DECOY.count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      pool.launch(
        planFlight({
          from: hand,
          to: {
            x: hands.x + side * DECOY.wideShare * (box.right - box.left),
            y: view.bottom - FLOOR_UP_PX,
          },
          aimed: false,
          motion: pool.def.motion,
          amp: pool.def.amp,
          speed: DECOY.speed,
          tier: { telegraphS: ms / 1000, world: worldNumber(placeId) },
          box,
          side,
          seed: i * 0.37,
        }),
        false,
      );
    }
  }

  private _return(ms: number, perfect: boolean): void {
    this._d.boss.atk.duelRest();
    const ask = this._thing.take(ms, perfect);
    if (!ask) return;
    this._back.start(ask);
    const at = goldAfter(ask.flight, ask.t, 0);
    this._d.h.fx.ring(at.x, at.y, perfect ? RINGS.perfect : RINGS.hit, GOLD.tint);
  }

  private _struck(): void {
    const { boss, pool, h } = this._d;
    if (!this._back.on) return;
    this._back.stop();
    const at = boss.weakNow();
    // His own thing bursts on his face, in its own colours.
    pool.bits.burst(pool.def.burst, at.x, at.y, 12, 1.2);
    h.fx.ring(at.x, at.y, RINGS.struck, GOLD.tint);
  }

  destroy(): void {
    this._thing.destroy();
    this._back.destroy();
    this._rim.destroy();
  }
}

export const returnsPart: DuelPartMaker | null = (host, fight) => new Returns(host, fight);

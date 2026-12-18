/**
 * What a tossed instrument adds to the Concert's score and look: a hit at the peak of its hang
 * is PERFECT (a ring, the word and a small extra pay, once a toss), and landing back in its slot
 * is felt (a pulse and a puff). Reads the plan and the phases the motion keeps.
 */

import type { Spinner } from '../../../entities/spinner/Spinner';
import { spawnSplash } from '../../../entities/waterParticle/splashVFX';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { visitorScale } from '../../show/showRules';
import type { ConcertKit } from '../concertKit.types';
import { popText, ringAt } from './wave/waveFx';
import { TOSS_LAND_PULSE, TOSS_PERFECT_PAY_SHARE } from './kinds.data';
import { tossAt, type TossStage } from './kindRules';
import type { SeatMotion } from './motion.types';
import { speedFor } from './motionRules';

export class TossJuice {
  private readonly _stage = new Map<number, TossStage>();
  private readonly _paid = new Set<number>();

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _totalSeats: number,
    private readonly _plan: () => readonly (SeatMotion | null)[],
    private readonly _phase: () => readonly number[],
    private readonly _finger: () => boolean,
  ) {
    _kit.juice.hitListener = (spinner) => this._hit(spinner);
  }

  private _stageOf(seat: number): TossStage | null {
    const m = this._plan()[seat];
    if (!m || m.kind !== 'toss') return null;
    return tossAt(m, this._phase()[seat] ?? 0, this._finger(), speedFor(this._finger())).stage;
  }

  /** A hit landed on `spinner` (null: a blast that missed): in the hang it is PERFECT, once a toss. */
  private _hit(spinner: Spinner | null): void {
    if (!spinner) return;
    const seat = this._kit.wall.spinners.indexOf(spinner);
    if (seat < 0 || this._stageOf(seat) !== 'hang' || this._paid.has(seat)) return;
    this._paid.add(seat);
    const kit = this._kit;
    const third = visitorScale(this._totalSeats, kit.pay.coinBoost);
    kit.pay.payBurst([spinner], Math.max(1, Math.round(third * TOSS_PERFECT_PAY_SHARE)));
    ringAt(kit.scene, spinner.x, spinner.y, 1.2);
    popText(kit.scene, spinner.x, spinner.y - spinner.def.r - 10, 'PERFECT!', COLOUR_HEX.sunnyGold);
  }

  /** One frame: finds the tosses that have just landed. */
  update(_now: number): void {
    this._plan().forEach((m, seat) => {
      if (!m || m.kind !== 'toss') return;
      const stage = this._stageOf(seat);
      if (stage === null) return;
      const before = this._stage.get(seat);
      this._stage.set(seat, stage);
      if (stage === 'rise') this._paid.delete(seat);
      if (before === 'fall' && stage === 'rest') this._landed(seat);
    });
  }

  private _landed(seat: number): void {
    const s = this._kit.wall.spinners[seat];
    if (!s) return;
    s.pulse(TOSS_LAND_PULSE);
    spawnSplash(this._kit.scene, s.x, s.y + s.def.r, COLOUR.cloud);
  }
}

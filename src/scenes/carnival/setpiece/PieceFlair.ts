/** What happens when a set piece or a big moment's target goes down: the late bonus, the pieces it breaks into, the parade's ladder and jackpot, the pinata's burst. */

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { PARADE, PINATA } from '../bigmoment/bigMoment.data';
import {
  pinataBonus,
  pinataBurst,
  paradeJackpot,
  paradeStep,
  paradeWon,
} from '../bigmoment/bigMomentRules';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalHud } from '../CarnivalHud';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import { afterSeen } from '../hitfeel/hitState';
import { loomNearness } from './setPieceMotion';
import { bitId, pinataTreatId } from './setPieceTargets';
import { lateBonus, setPieceOf } from './setPieceRules';
import { BIT } from './setPieces.data';
import { sfxBurst, sfxJackpot, sfxPop } from './setPieceSound';
import { formatCount } from '../../../utils/formatCount';

/** A paid amount as the "+N" words print it (whole to 99,999, then compact). */
const fmt = (n: number): string => formatCount(n, 6);

export interface FlairHost {
  field(): TargetField;
  fx(): CarnivalFx;
  hits(): CarnivalHits;
  hud(): CarnivalHud;
}

const pan = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));

/** One parade's running count. */
export class ParadeTally {
  popped = 0;
  gone = 0;
  paid = false;
  constructor(readonly count: number = PARADE.count) {}
  get settled(): boolean {
    return this.popped + this.gone >= this.count;
  }
}

/** A balloon of a parade was splashed: the pay climbs with the count, and the last of a whole parade pays the jackpot. */
export function balloonDown(
  h: FlairHost,
  t: CarnivalTarget,
  tally: ParadeTally,
  place: number,
): void {
  tally.popped++;
  const step = paradeStep(tally.popped, place);
  const { x, y, size } = t;
  afterSeen(h.fx(), () => {
    const got = h.hits().pay(step, x, y);
    h.fx().float(x, y - size * 0.6, `+${fmt(got)}`, '#FFC93C', true);
  });
  sfxPop(tally.popped - 1, pan(t.x));
  if (tally.settled && paradeWon(tally.popped, tally.gone, tally.count) && !tally.paid) {
    tally.paid = true;
    const fx = h.fx();
    const jackpot = h.hits().pay(paradeJackpot(place), view.centreX, t.y);
    fx.coinRain(PARADE.rainCoins);
    fx.confetti(view.centreX, t.y, PARADE.confetti);
    fx.ring(t.x, t.y, 1.6, COLOUR.sunnyGold);
    fx.kick(true);
    fx.float(view.centreX, t.y - 80, `PARADE! +${jackpot}`, '#FFC93C', true);
    h.hud().shout('GOLDEN PARADE!', '#FFC93C', 1100);
    sfxJackpot();
  }
}

/** The pinata burst: coins, confetti, a bonus and a fan of treats that bounce about, to be splashed for more. */
export function pinataDown(h: FlairHost, t: CarnivalTarget, place: number): void {
  const fx = h.fx();
  const { x, y, size } = t;
  afterSeen(fx, () => {
    const bonus = h.hits().pay(pinataBonus(place), x, y);
    fx.coinRain(PINATA.rainCoins);
    fx.float(x, y - size * 0.5, `+${fmt(bonus)}`, '#FFC93C', true);
  });
  fx.confetti(t.x, t.y, PINATA.confetti);
  fx.ring(t.x, t.y, 1.5, COLOUR.grannyPink);
  fx.kick(true);
  h.hud().shout('PINATA!', '#FF6BA8', 900);
  sfxBurst(pan(t.x));
  for (const b of pinataBurst()) {
    const k = h.field().spawn(pinataTreatId(b.id), {
      speedScale: 1,
      hpScale: 1,
      at: { x: t.x, y: t.y },
    });
    if (!k) continue;
    // The flung pinata does not knock its own treats.
    t.knocked.add(k);
    k.m.vx = b.vx;
    k.m.vy = b.vy;
  }
}

/** A looming piece splashed when it had come right up pays more; a split piece breaks into small ones that bounce away. */
export function pieceDown(h: FlairHost, t: CarnivalTarget): void {
  const p = setPieceOf(t.def.id);
  if (!p) return;
  if (p.move === 'loom') {
    const near = loomNearness(t.m.age);
    const extra = lateBonus(p.gold, near);
    const { x, y, size } = t;
    if (extra > 0)
      afterSeen(h.fx(), () => {
        const got = h.hits().pay(extra, x, y, false);
        const say = near > 0.8 ? `CLOSE ONE! +${fmt(got)}` : `+${fmt(got)}`;
        h.fx().float(x, y - size * 0.7, say, '#FFC93C', true);
      });
  }
  const s = p.extras.split;
  if (!s) return;
  for (let i = 0; i < s.count; i++) {
    const k = h.field().spawn(bitId(p.id), { speedScale: 1, hpScale: 1, at: { x: t.x, y: t.y } });
    if (!k) continue;
    // The flung piece does not knock its own bits.
    t.knocked.add(k);
    const f = s.count > 1 ? i / (s.count - 1) - 0.5 : 0;
    k.m.vx = f * 2 * BIT.spread;
    k.m.vy = -BIT.popUp * (1 - 0.3 * Math.abs(f * 2));
  }
}

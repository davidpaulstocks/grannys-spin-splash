/** Package D6 of the duel: what the return, the hit on his face and the fall of a pair of hearts feel and sound like (the heavy blow's thump is `scarebig/BigBlow.ts`'s, the shield's clang `skill/DuelShield.ts`'s). */

import type { Pt } from '../../ammo/ammo.types';
import { BOSSHEARTS } from '../../bosshit/bosshit.data';
import { SHARD } from '../../bossread/bossread.data';
import { winHost, type WinHost } from '../../win/winHost';
import type { DuelEvent, DuelHost, DuelPart, DuelPartMaker } from '../duel.types';
import { goldThing } from '../goldLive';
import { playBonk, playReturn, primeReturnAudio } from '../returnAudio';
import { ReturnFx } from '../ReturnFx';

/** The band's stab as a pair of hearts falls (the accent's level, 1 to 5). */
const STAB_LEVEL = 4;

class Juice implements DuelPart {
  private readonly _fx: ReturnFx;
  private readonly _stage: WinHost;
  /** Where the gold thing was last seen (it is out of the air by the time its return is told). */
  private _gold: Pt | null = null;

  constructor(private readonly _d: DuelHost) {
    const { scene, fx } = _d.h;
    this._stage = winHost(scene);
    this._fx = new ReturnFx(scene, this._stage.state, fx);
    primeReturnAudio();
  }

  on(e: DuelEvent): void {
    const { boss, h } = this._d;
    if (e.type === 'windup') primeReturnAudio();
    else if (e.type === 'returned') {
      const face = boss.weakNow();
      const lunge = e.q.kind === 'lunge';
      const at = lunge ? face : (this._gold ?? face);
      this._gold = null;
      this._fx.returned(at, face.x - at.x, lunge ? -1 : face.y - at.y, e.perfect, lunge);
      playReturn(at.x, e.perfect);
    } else if (e.type === 'struck') {
      const face = boss.weakNow();
      // The one that ends him is the last blow's to show.
      if (e.damage <= 0) this._fx.struck(face, e.perfect);
      playBonk(face.x);
    } else if (e.type === 'recover' && e.spent)
      h.fx.after(SHARD.ms + BOSSHEARTS.cascadeMs, () =>
        this._stage.audio.accent('full', STAB_LEVEL),
      );
  }

  update(): void {
    const g = goldThing()?.spot();
    if (g) this._gold = { x: g.x, y: g.y };
    this._fx.update();
  }

  destroy(): void {
    this._fx.destroy();
  }
}

export const juicePart: DuelPartMaker | null = (host) => new Juice(host);

/**
 * The charge's release as a salvo: `ChargeHook` asks it for the plan the blast's pops are timed by
 * (`blastHost.runBlast` hands it what will pop) and it throws the bombs that land as they pop.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../../systems/lightFx';
import { view } from '../../../../utils/view';
import type { CarnivalFire } from '../../CarnivalFire';
import { shotSpec } from '../../level/levelShot';
import { drawRadius } from '../../projlook/lookRules';
import { pouchDress } from '../../projlook/pouchLook';
import type { BlastPlan } from '../blastHost';
import type { BlastShape, Pt } from '../chargeRules';
import { BombSalvo } from './BombSalvo';
import { BLAST_SALVO_ON, SALVO, SALVO_LOOK } from './salvo.data';
import { planSalvo, popDelay, salvoOf } from './salvoRules';

export class SalvoHook {
  private readonly _salvo: BombSalvo | null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    this._salvo = BLAST_SALVO_ON ? new BombSalvo(_scene) : null;
  }

  /** The plan of a blast of `shape` from `muzzle` along `angle`, the balloon hanging at `pouch` (undefined: no salvo, the jet as it was). */
  plan(muzzle: Pt, pouch: Pt, angle: number, shape: BlastShape): BlastPlan | undefined {
    const salvo = this._salvo;
    const dress = pouchDress(this._scene);
    if (!salvo || !dress) return undefined;
    return (hits, boss) => {
      const low = lightFx();
      const seen = this._seen(muzzle, angle, shape.length);
      const marks = hits.map((h) => ({ x: h.x, y: h.y, delayMs: popDelay(h.at, shape.length) }));
      const bossMark = boss && { ...boss, delayMs: popDelay(boss.at, shape.length) };
      const bombs = planSalvo({ muzzle, angle, shape, seen, marks, boss: bossMark, low });
      const fire = this._fire;
      const size = shotSpec(fire.host.tier()).size * fire.launcher.size;
      const wide = view.portrait ? 1 : SALVO.sidewaysSize;
      const r = Math.max(SALVO.minBaseR, drawRadius(size)) * salvoOf(shape.share, low).size * wide;
      salvo.play(bombs, {
        muzzle,
        pouch,
        dress,
        r,
        tint: fire.bombTint,
        land: (x, y, a) =>
          fire.water?.burst(x, y, a, 0, fire.bombTint, SALVO_LOOK.splashSize, { id: -1, x, y }),
      });
      return { pops: marks.map((m) => m.delayMs), boss: bossMark?.delayMs ?? 0 };
    };
  }

  /** How far along the aim the screen goes before its edge, px. */
  private _seen(m: Pt, angle: number, length: number): number {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const up = s < 0 ? (view.top + 40 - m.y) / s : length;
    const side = Math.abs(c) < 1e-3 ? length : ((c > 0 ? view.right : view.left) - m.x) / c;
    return Math.max(80, Math.min(length, up, side));
  }

  destroy(): void {
    this._salvo?.destroy();
  }
}

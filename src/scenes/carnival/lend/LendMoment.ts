/**
 * The boss loan (docs/PFT_PASS_PLAN_2026-12-24.md, section 0.1, package P4): as the Garden's villain lands,
 * the top launcher drops into Granny's hands by itself (`LentBlaster`, forced on although launchers are won),
 * with a fanfare and a ring counting 12 s round her hands; while it is held each landed hit on him counts far
 * more (`lendRuntime.lentBossDamage`). At his fall, or when the 12 s run out, her own launcher is back and the
 * lent one flies to the goal bar as a lit silhouette (`LendGoal`). Once a session, never saved, never over a
 * cold open, a card or any boss but world 1's first. A later visit comes through `requestLendVisit` (P7).
 * Poki hears `lend/1/start` and `lend/1/complete` (boss loan only).
 */

import { lendEvent } from '../../../systems/funnelBreakthrough';
import { COLOUR } from '../../../utils/colour';
import { lightFx } from '../../../systems/lightFx';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { ExtrasHost, ExtrasView } from '../CarnivalExtras';
import { LentBlaster } from '../coldopen/LentBlaster';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { launcherDef } from '../launchers/launcherDefs';
import { fetchPrizeArt } from '../prize/prizeArt';
import type { LauncherShop } from '../shop/LauncherShop';
import { LEND, LEND_ON, LEND_RING } from './lend.data';
import { LendGoal } from './LendGoal';
import { LendRing } from './LendRing';
import { lendDue } from './lendRules';
import {
  lendBegan,
  lendEnded,
  lentThisSession,
  silhouetteEarned,
  takeLendVisit,
} from './lendRuntime';

export class LendMoment {
  private readonly _lend: LentBlaster;
  private readonly _ring: LendRing;
  private readonly _goal: LendGoal;
  private readonly _world: number;
  private _firstBoss: CarnivalBoss | null = null;
  private _otherBoss = false;
  private _bossAgeMs = 0;
  /** The loan running now: whether it is the boss loan, and her own launcher's id when it began. */
  private _run: { fromBoss: boolean; ownId: string } | null = null;

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _shop: LauncherShop | null,
  ) {
    this._world = worldNumber(_h.placeId);
    const p = _h.pieces;
    this._lend = new LentBlaster(
      {
        scene: _h.scene,
        state: p.state,
        get gunId() {
          return p.gunId();
        },
        rig: () => p.rig(),
        setRig: (r) => p.setRig(r), // the picture only: her own launcher stays the one the shop and save know
        equip: (id) => {
          const g = launcherDef(id);
          if (g) _h.fire.useWater(_h.fx.water, g.particleColour, id);
        },
      },
      { gunId: LEND.gunId, ms: LEND.ms, tier: LEND.tier, force: true, noBar: true },
    );
    this._ring = new LendRing(_h.scene);
    this._goal = new LendGoal(_h.scene, LEND.gunId);
    if (silhouetteEarned()) this._goal.showNow();
    if (LEND_ON && this._world === LEND.world && !lentThisSession())
      fetchPrizeArt(_h.scene, [LEND.gunId]);
  }

  /** True while a launcher is lent. */
  get active(): boolean {
    return this._run !== null;
  }

  /** One frame: `dtMs` of world time. */
  update(dtMs: number, v: ExtrasView): void {
    const boss = this._h.pieces.boss();
    if (boss && !this._firstBoss && !this._otherBoss) this._firstBoss = boss;
    else if (boss && boss !== this._firstBoss) this._otherBoss = true;
    if (boss && boss === this._firstBoss) this._bossAgeMs += dtMs;
    const fighting = !!boss && (boss.state === 'intro' || boss.state === 'fight');
    if (
      !this._run &&
      lendDue({
        on: LEND_ON,
        world: this._world,
        lentThisSession: lentThisSession(),
        firstBoss: !!boss && boss === this._firstBoss && !this._otherBoss,
        bossFighting: fighting,
        bossAgeMs: this._bossAgeMs,
        coldOpen: this._h.pieces.state.coldOpenHolds,
        card: v.mode === 'results',
      })
    )
      this._begin(true);
    const visit = takeLendVisit();
    if (visit && LEND_ON && !this._run && v.mode === 'play') this._begin(false);
    this._lend.update(dtMs);
    const run = this._run;
    if (run) {
      const overridden = this._h.pieces.gunId() !== run.ownId; // a launcher of her own was put in her hands
      const fell = run.fromBoss && !!this._firstBoss?.beaten;
      if (overridden || fell || this._lend.leftMs <= 0 || v.mode === 'results')
        this._finish(!overridden);
    }
    const hands = this._hands();
    this._ring.update(dtMs, hands.x, hands.y, this._run ? this._lend.leftMs : 0);
    this._goal.update(dtMs, !this._shop || this._shop.steppedAside || v.bossUp);
  }

  private _hands(): { x: number; y: number } {
    const m = this._h.fire.host.muzzle();
    return { x: m.x, y: m.y + LEND_RING.handsBelowMuzzlePx };
  }

  private _begin(fromBoss: boolean): void {
    this._run = { fromBoss, ownId: this._h.pieces.gunId() };
    lendBegan(fromBoss);
    this._lend.start();
    if (fromBoss) lendEvent('start');
    const { x, y } = this._hands();
    const fx = this._h.fx;
    fx.ring(x, y, 2.6, COLOUR.sunnyGold);
    fx.splash(x, y, 18, 1.4, COLOUR.sunnyGold);
    if (!lightFx()) {
      fx.confetti(x, y - 60, 40);
      fx.ring(x, y, 4, COLOUR.cloud);
    }
    fx.kick(true);
    this._h.pieces.audio.accent('full', 5);
    this._h.pieces.rig()?.kick();
  }

  /** The loan ends: her own launcher back (`restore`), the lent one to the goal bar. */
  private _finish(restore: boolean): void {
    const run = this._run;
    if (!run) return;
    this._run = null;
    const from = this._hands();
    this._lend.end(restore);
    lendEnded(true);
    if (run.fromBoss) lendEvent('complete');
    this._goal.flyFrom(from.x, from.y - 40);
    this._h.fx.ring(from.x, from.y, 1.8, COLOUR.sunnyGold);
  }

  destroy(): void {
    // Torn down mid-loan (the world is left): nothing is swapped back now, the next world starts with her own.
    if (this._run) {
      this._run = null;
      this._lend.end(false);
      lendEnded(false);
    }
    this._lend.destroy();
    this._ring.destroy();
    this._goal.destroy();
  }
}

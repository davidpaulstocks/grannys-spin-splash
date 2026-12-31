/**
 * A boss's attack rhythm: the tell (the stage heats up and the body winds up), the pattern chosen,
 * and the missiles leaving the boss's hand one by one as its body makes its strike. With jeopardy
 * on, only the planned ones are aimed at Granny; each missile's flight is planned as it is thrown
 * (ammo/ammoRules.ts), so its warning never falls under what the world's tier asks. Nothing is
 * aimed in the fight's opening, and in the first worlds the first throw that can hurt is slow
 * (`BOSS_GRACE`).
 */

import { view } from '../../utils/view';
import type { BossAttack, BossPhase } from './boss.data';
import type { BossHost } from './bossHost.types';
import type { BossMissiles } from './BossMissiles';
import { launchesFor, pickAttack, type MissileLaunch } from './bossRules';
import { heatUp } from './bosses/BossHeat';
import type { BossMoves } from './bosses/moves/BossMoves';
import { releaseS } from './bosses/moves/bossMoveRules';
import type { CarnivalTarget } from './CarnivalTarget';
import { FLOOR_UP_PX, handsPoint, planFlight, probeTier, type StageBox } from './ammo/ammoRules';
import { playRecipe } from './ammo/ammoSound';
import { HEAT_SOUND } from './ammo/ammoSounds.data';
import type { FlightSpec } from './ammo/ammo.types';
import { inLauncherZone } from './ammo/warnRules';
import { aimAllowed, aimSpaced, attackPace, landingX } from './jeopardy/jeopardyRules';
import { activeJeopardy } from './jeopardy/jeopardyRuntime';
import { playBottom } from './playArea';
import { guardOpenIn, guardReset, guardThrown, guardWindup, openMsFor } from './skill/reloadRules';
import { skillOn } from './skill/currentShot';
import { BigAttacks } from './bigattack/BigAttacks';
import { bossHitWindup } from './bosshit/bossHitRuntime';
import { activeDuel } from './duel/duelSeam';

type Launch = MissileLaunch & { aimed?: boolean };

const FIRST_ATTACK_MS = 1200;
/** The heat at the screen's edges as a missile that will really hit leaves: a little more each phase. */
const TELL_HEAT = { base: 0.5, perPhase: 0.12, riseMs: 120, holdMs: 140, fallMs: 380 } as const;
/** With hearts off, a missile's warning is at least this, s (there is no tier to ask). */
const PLAIN_TELEGRAPH_S = 0.9;
/** A missile that is not aimed lands at least this far inside the stage's sides, px. */
const SIDE_PAD_PX = 44;
const SKY_PAD_PX = 16;

export class BossAttacks {
  /** Ms of tell left (above 0 while it winds up). */
  tell = 0;
  /** How long the tell that is running lasts, ms. */
  tellMs = 1;
  private _attackAt = FIRST_ATTACK_MS;
  private _now: BossAttack | null = null;
  private _pending: { delayS: number; flight: FlightSpec; zone: boolean }[] = [];
  /** The edge pulse of the attack under way: its strength, and whether it has gone off. */
  private _heat = 0;
  private _pulsed = true;
  private _clock = 0;
  private _last: BossAttack['id'] | null = null;
  private _thrown = 0;
  /** The attack winding up may aim at Granny; its bombs give at least `_warnS` of warning (0: the tier's). */
  private _aimNow = false;
  private _warnS = 0;
  /** A bomb has been aimed at Granny in this fight. */
  private _aimedYet = false;
  /** The fight time the last aimed attack began, ms (-1: none yet). */
  private _lastAimMs = -1;
  /** His guard (`skill/`): his weak point is open until his first wind-up and for a while after each attack. */
  private _guard = guardReset(FIRST_ATTACK_MS);
  private _ms = 0;
  /** His lunge and fast shot (`bigattack/`), and the rest after one. */
  private readonly _big: BigAttacks;
  private _gapMs = 2000;
  /** The duel's pose begins when this much of the wind-up is left, ms (0: begun, or none). */
  private _poseMs = 0;

  constructor(
    private readonly _h: BossHost,
    private readonly _pool: BossMissiles,
    private readonly _target: CarnivalTarget,
    private readonly _moves: BossMoves,
    /** The world's number on the journey, 1-based (the first world's warning has its own floor). */
    private readonly _world: number,
  ) {
    this._big = new BigAttacks(_h, _target, _world);
  }

  /** A hit on him landed: during a big attack's wind-up a drawn-back throw counters it (extra damage returned). */
  counter(damage: number, px: number, py: number): number {
    if (activeDuel()) return 0;
    const bonus = this._big.counter(damage, px, py);
    if (bonus > 0) this._afterBig();
    return bonus;
  }

  /** A big attack is due and the air is clear of bombs that can hurt (never two threats at once). */
  private _bigNow(ms: number): boolean {
    return !!this._big.due(ms) && !this._pool.list.some((m) => m.on && m.threat);
  }

  /** A big attack is over (landed, countered or blocked): his weak point opens and the next attack waits its rest. */
  private _afterBig(): void {
    this._guard = guardThrown(this._guard, this._ms, openMsFor(this._world - 1));
    this._attackAt = Math.max(this._attackAt, this._ms + this._gapMs);
  }

  /** His weak point is uncovered now: quick lobs hurt him and pulled throws hurt him more. */
  get open(): boolean {
    const duel = activeDuel();
    if (duel) return duel.open;
    return !skillOn() || guardOpenIn(this._guard, this._ms, this._world);
  }

  /** The first attack comes at `at` on the boss's clock; nothing already planned is thrown (`keepBig`: a lunge or fast shot under way goes on, as at a phase change). */
  reset(at: number, keepBig = false): void {
    if (!keepBig) this._big.cancel();
    if (!this._big.busy) this._guard = guardReset(at);
    this._pending = [];
    this.tell = 0;
    this._attackAt = at;
    this._moves.reset();
  }

  /** The duel's wind-up for a throw, `ms` long: his body rears back for its last `poseShare`, he holds the thing up, and the red ring swells. */
  duelWindup(ms: number, poseShare = 1): void {
    const t = this._target;
    this.tell = this.tellMs = Math.max(1, ms);
    this._poseMs = this.tell * Math.min(1, poseShare);
    playRecipe(HEAT_SOUND.windup, 1, (t.x - view.centreX) / (view.width / 2));
    bossHitWindup(t.x, t.y, ms);
    this._duelPose();
  }

  /** The duel's thing leaves his hand now. */
  duelThrow(): void {
    this.duelRest();
    this._moves.strike();
    this._heat = TELL_HEAT.base;
    this._pulse();
  }

  /** He stops winding up. */
  duelRest(): void {
    this.tell = 0;
    this._poseMs = 0;
    this._target.tell = false;
  }

  private _duelPose(): void {
    if (this._poseMs <= 0 || this.tell > this._poseMs) return;
    this._moves.windup(this._poseMs);
    this._poseMs = 0;
  }

  /** One frame of the fight: `ms` is the fight's clock, `phaseIdx` the boss phase (0 to 2). */
  update(phase: BossPhase, phaseIdx: number, ms: number, dt: number): void {
    const t = this._target;
    this._ms = ms;
    this._gapMs = phase.gapMs;
    if (activeDuel()) {
      // The duel asks the questions: here only his pose is counted down.
      if (this.tell <= 0) return;
      this.tell = Math.max(0, this.tell - dt * 1000);
      t.tell = this.tell > 0 && Math.floor(ms / 90) % 2 === 0;
      return this._duelPose();
    }
    if (this._big.busy) {
      if (this._big.update(dt)) this._afterBig();
    } else if (this.tell > 0) {
      this.tell -= dt * 1000;
      t.tell = Math.floor(ms / 90) % 2 === 0;
      if (this.tell <= 0) {
        t.tell = false;
        if (this._now) this._launch(this._now, phaseIdx);
        this._guard = guardThrown(this._guard, ms, openMsFor(this._world - 1));
      }
    } else if (ms >= this._attackAt && this._pending.length === 0 && this._bigNow(ms)) {
      const total = this._big.start(this._big.due(ms) ?? 'lunge', ms);
      this._guard = guardWindup(this._guard, ms);
      this._attackAt = ms + total + phase.gapMs;
    } else if (ms >= this._attackAt && this._pending.length === 0) {
      const a = pickAttack(phase, this._last, this._h.rng);
      const j = activeJeopardy();
      this._now = a;
      this._last = a.id;
      this._aimNow =
        !!j &&
        j.aimedIn(phaseIdx) > 0 &&
        aimAllowed(ms + phase.tellMs) &&
        aimSpaced(this._world, ms, this._lastAimMs);
      if (this._aimNow) this._lastAimMs = ms;
      const pace = attackPace(this._world, phase.tellMs, this._aimNow && !this._aimedYet);
      this._warnS = pace.warnS;
      this.tell = pace.tellMs;
      this.tellMs = pace.tellMs;
      // The body winds up; the stage's edges pulse only as a missile that will really hit leaves.
      this._heat = TELL_HEAT.base + TELL_HEAT.perPhase * phaseIdx;
      playRecipe(HEAT_SOUND.windup, 1, (t.x - view.centreX) / (view.width / 2));
      this._moves.windup(pace.tellMs);
      if (this._aimNow) bossHitWindup(t.x, t.y, pace.tellMs);
      this._attackAt = ms + phase.gapMs + pace.tellMs;
      this._guard = guardWindup(this._guard, ms);
    }
    this._clock += dt;
    for (let i = this._pending.length - 1; i >= 0; i--) {
      const l = this._pending[i];
      if (l && this._clock >= l.delayS) {
        if (this._pool.launch(l.flight, l.zone) && !this._pulsed) this._pulse();
        this._pending.splice(i, 1);
      }
    }
  }

  /** The edge pulse, once an attack, as its first warned missile leaves (never a dim). */
  private _pulse(): void {
    this._pulsed = true;
    const { riseMs, holdMs, fallMs } = TELL_HEAT;
    heatUp(this._h.scene, { peak: this._heat, riseMs, holdMs, fallMs, rumble: true });
  }

  /** The stage as his missiles see it. */
  box(): StageBox {
    const b = this._h.bounds();
    return { left: b.left, right: b.right, top: b.top, lineY: playBottom(), bottom: view.bottom };
  }

  private _launch(a: BossAttack, phaseIdx: number): void {
    const t = this._target;
    const j = activeJeopardy();
    const aim = this._h.aimPoint();
    const box = this.box();
    const def = this._pool.def;
    this._moves.strike();
    const raw = launchesFor(a, t.x, t.y, aim.x, aim.y, this._h.bounds(), this._h.rng);
    const planned: Launch[] = j?.plan(raw, phaseIdx, aim.x, this._aimNow ? undefined : 0) ?? raw;
    if (planned.some((l) => l.aimed === true)) this._aimedYet = true;
    const tier = j
      ? probeTier((r, p, x) => j.plan(r as MissileLaunch[], p, x), phaseIdx, aim.x, box.lineY)
      : { telegraphS: PLAIN_TELEGRAPH_S, speed: 1 };
    const telegraphS = Math.max(tier.telegraphS, this._warnS);
    const hands = handsPoint(j?.grannyX() ?? aim.x, view.bottom);
    const floorY = view.bottom - FLOOR_UP_PX;
    const n = planned.length;
    this._pending = planned.map((l, i) => {
      const aimed = j ? l.aimed === true : false;
      // Rain falls from the sky in its own time; everything else leaves the boss's hand as its body strikes.
      const fromSky = a.id === 'rain';
      const delayS = fromSky ? l.delayS : releaseS(def.strike, i, n);
      // Rain starts just under the top strip, clear of the coin counter and the hearts.
      const from = fromSky
        ? { x: l.x, y: Math.max(l.y, box.top + SKY_PAD_PX) }
        : this._moves.handAt(delayS);
      const landX = landingX(l, floorY) ?? l.x;
      const to = aimed
        ? { x: hands.x + (landX - aim.x), y: hands.y }
        : {
            x: Math.min(box.right - SIDE_PAD_PX, Math.max(box.left + SIDE_PAD_PX, landX)),
            y: floorY,
          };
      const flight = planFlight({
        from,
        to,
        aimed,
        motion: def.motion,
        amp: def.amp,
        speed: a.speed * tier.speed,
        tier: { telegraphS, world: this._world },
        box,
        side: (this._thrown++ + i) % 2 === 0 ? 1 : -1,
        seed: (i * 0.37) % 1,
      });
      return { delayS, flight, zone: inLauncherZone(to, hands, box) };
    });
    this._pulsed = false;
    this._clock = 0;
  }
}

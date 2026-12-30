/**
 * The angry creatures in play: during a wave about a quarter of the ordinary creatures are angry
 * (a red ring and an angry badge); one gap at a time, one of them aims a red line at Granny for a
 * second or so and then throws an angry bomb (`ShooterVolley`). Popping it while it aims cancels the
 * throw with a bonus. Nothing aims during the boss, the cage, the opening, a pick or a level-up.
 */

import { setAiming } from '../../../r3d/rigged/aimSeam';
import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import { lightFx } from '../../../systems/lightFx';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import { playRecipe } from '../ammo/ammoSound';
import { HEAT_SOUND } from '../ammo/ammoSounds.data';
import { handsPoint } from '../ammo/ammoRules';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { first10Used } from '../first10/first10State';
import { activeRush } from '../rush/attachRush';
import { readRushScene, type RushScene } from '../rush/rushScene';
import type { Hittable } from '../controls/fire.types';
import { shooterTaught } from './shooterCalm';
import { eligibleAngry, inAimZone, setPickPlace } from './shooterPick';
import { bakeShooterArt } from './shooterArt';
import { ShooterMarks, type AimLine, type Mark } from './ShooterMarks';
import { ShooterVolley } from './ShooterVolley';
import {
  AFTER_HIT_HOLD_S,
  AIM_LOOK,
  FIRST_GAP_S,
  HIT_WINDOW_S,
  MARK_CAP,
  MARK_CAP_LIGHT,
  REPEAT_COOLDOWN_S,
  TEACH,
  THREAT_CAP,
  THREAT_CAP_LIGHT,
} from './shooters.data';
import { angerAllowed, attackRoom, isAngry, nextGapMs, seeded, shooterTier } from './shooterRules';
import { lagMaxMs } from '../../../systems/lagClamp';

interface Angry {
  t: CarnivalTarget;
  mark: Mark;
  /** Clock ms before which it may not aim again. */
  readyMs: number;
  phase: number;
}

interface Aim {
  a: Angry;
  line: AimLine;
  ms: number;
  totalMs: number;
  teach: boolean;
}

export class ShooterDirector {
  private readonly _p: RushScene;
  private readonly _world: number;
  private readonly _marks: ShooterMarks;
  private readonly _volley: ShooterVolley;
  private readonly _angry = new Map<number, Angry>();
  private readonly _aims: Aim[] = [];
  private readonly _rng: () => number;
  private _gapMs = FIRST_GAP_S * 1000;
  private _holdMs = 0;
  private _clockMs = 0;
  private _waveWas = -1;
  private _runMs = 0;
  private _hearts = -1;
  private _hits = 0;
  /** Attacks started / cancelled by popping the creature this world (debug read-outs). */
  started = 0;
  cancelled = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _field: () => TargetField,
  ) {
    bakeShooterArt(scene);
    this._p = readRushScene(scene);
    this._world = worldNumber(this._p.placeId);
    setPickPlace(this._p.placeId);
    this._rng = seeded(this._world * 1013 + 7);
    const light = lightFx();
    const tier = shooterTier(this._world);
    const dots = light ? AIM_LOOK.dotsLight : AIM_LOOK.dots;
    this._marks = new ShooterMarks(
      scene,
      light ? MARK_CAP_LIGHT : MARK_CAP,
      tier.maxAttacking,
      dots,
    );
    this._volley = new ShooterVolley(scene, this._p, this._world);
  }

  /** Bombs in the air, for the water to reach. */
  hittables(): Hittable[] {
    return this._volley.hittables();
  }

  /** Holds them for `ms`; with `clear` the aims and the bombs in the air go too (no pay, no heart). */
  calm(ms: number, clear: boolean): void {
    this._holdMs = Math.max(this._holdMs, ms);
    if (clear) this._clearAll();
  }

  /** Debug: the next attack may start now. */
  hurry(): void {
    this._gapMs = 0;
    this._holdMs = 0;
    this._runMs = Math.max(this._runMs, 1e6);
  }

  /** Debug read-out. */
  info(): Record<string, number | boolean> {
    return {
      world: this._world,
      angry: this._angry.size,
      aiming: this._aims.length,
      inAir: this._volley.inAir,
      started: this.started,
      cancelled: this.cancelled,
      shot: this._volley.shot,
      landed: this._volley.landed,
      hits: this._hits,
      gapMs: Math.round(this._gapMs),
      taught: shooterTaught(),
    };
  }

  update(deltaMs: number): void {
    const j = activeJeopardy();
    const s = this._p.state;
    const dt = s.freezeMs > 0 ? 0 : (Math.min(deltaMs, lagMaxMs()) / 1000) * (s.slowMs > 0 ? 0.4 : 1);
    this._clockMs += dt * 1000;
    const ageS = this._clockMs / 1000;
    if (!j) return this._clearAll();
    this._watchHearts(j.health.hearts);
    const d = this._p.director();
    const st = d.stage;
    if (st.wave !== this._waveWas) {
      this._waveWas = st.wave;
      this._runMs = 0;
      this._gapMs = Math.max(this._gapMs, FIRST_GAP_S * 1000);
    }
    const running = d.phase === 'waves' && st.phase === 'run';
    if (running) this._runMs += dt * 1000;
    if (this._holdMs > 0) this._holdMs -= dt * 1000;
    const bossNear = this._p.boss() !== null || d.approaching;
    const stageHeld = this._p.stageHeld();
    const playing = s.mode === 'play' && s.live;
    if (bossNear || stageHeld || !playing || j.ko.active) this._clearAll();
    const allowed = angerAllowed({
      world: this._world,
      wave: st.inRound,
      newcomer: first10Used(),
      inWaves: d.phase === 'waves',
      running,
      runMs: this._runMs,
      bossNear,
      stageHeld,
      held: this._holdMs > 0 || j.ko.active,
      playing,
    });
    this._volley.step(dt, ageS);
    this._updateAngry(allowed, ageS);
    this._updateAims(dt, ageS, allowed, j.grannyX());
    if (!allowed) return;
    this._gapMs -= dt * 1000;
    if (this._gapMs <= 0) this._tryAttack(j.carry.gentle);
  }

  private _threats(): number {
    return this._aims.length + this._volley.inAir + (activeRush()?.inAir ?? 0);
  }

  /** Marks the angry creatures on the wall (only while anger is allowed) and lets go of the gone ones. */
  private _updateAngry(allowed: boolean, ageS: number): void {
    for (const [id, a] of this._angry) {
      if ((allowed && eligibleAngry(a.t)) || this._aims.some((q) => q.a === a)) continue;
      this._marks.dropMark(a.mark);
      this._angry.delete(id);
    }
    if (allowed) {
      for (const t of this._field().list) {
        if (this._angry.has(t.id) || !eligibleAngry(t) || !isAngry(t.id, this._world)) continue;
        const mark = this._marks.takeMark();
        if (!mark) break;
        this._angry.set(t.id, { t, mark, readyMs: 0, phase: (t.id % 7) / 7 });
      }
    }
    for (const a of this._angry.values()) {
      const aiming = this._aims.some((q) => q.a === a);
      setAiming(a.t, aiming);
      this._marks.drawMark(a.mark, { x: a.t.x, y: a.t.y, size: a.t.size }, ageS, aiming, a.phase);
    }
  }

  private _tryAttack(gentle: boolean): void {
    const tier = shooterTier(this._world);
    const teach = !shooterTaught();
    const cap = teach ? 1 : lightFx() ? THREAT_CAP_LIGHT : THREAT_CAP;
    const room = attackRoom(tier, {
      attacking: this._aims.length + this._volley.inAir,
      threats: this._threats(),
      threatCap: cap,
      hitsInWorld: this._hits,
      runMs: this._runMs,
    });
    if (!room) return;
    const ready = [...this._angry.values()].filter(
      (a) =>
        a.readyMs <= this._clockMs &&
        inAimZone(a.t, this._p.bounds().top) &&
        !this._aims.some((q) => q.a === a),
    );
    if (ready.length === 0) return;
    const a = ready[Math.floor(this._rng() * ready.length)] as Angry;
    const line = this._marks.takeLine();
    if (!line) return;
    const totalMs = (teach ? TEACH.telegraphS : tier.telegraphS) * 1000;
    this._aims.push({ a, line, ms: 0, totalMs, teach });
    this.started++;
    playRecipe(HEAT_SOUND.windup, 0.8);
    a.t.hitReact(0, -1, false, 0.35);
    this._gapMs = nextGapMs(tier, gentle, this._rng);
  }

  private _updateAims(dt: number, ageS: number, allowed: boolean, grannyX: number): void {
    const hands = handsPoint(grannyX, view.bottom);
    for (let i = this._aims.length - 1; i >= 0; i--) {
      const q = this._aims[i] as Aim;
      const t = q.a.t;
      if (!t.alive || t.state !== 'live') {
        if (t.state === 'flung' || t.state === 'dying') this._cancel(t);
        this._endAim(i);
        continue;
      }
      if (!allowed) {
        this._endAim(i);
        continue;
      }
      q.ms += dt * 1000;
      const body = { x: t.x, y: t.y, size: t.size };
      const u = Math.min(1, q.ms / q.totalMs);
      this._marks.drawLine(q.line, body, hands, u, ageS, q.teach);
      if (u < 1) continue;
      const tier = shooterTier(this._world);
      this._volley.throwFrom(body, q.teach ? TEACH.flightS : tier.flightS, q.teach);
      t.hitReact(0, 1, true, 0.6);
      this._p.fx.ring(t.x, t.y, 1.1, COLOUR.danger);
      q.a.readyMs = this._clockMs + REPEAT_COOLDOWN_S * 1000;
      this._endAim(i);
    }
  }

  private _cancel(t: CarnivalTarget): void {
    this.cancelled++;
    this._volley.cancelPop(t.x, t.y);
  }

  private _endAim(i: number): void {
    const q = this._aims[i];
    if (!q) return;
    this._marks.dropLine(q.line);
    this._aims.splice(i, 1);
  }

  /** A heart lost soon after one of our bombs landed is ours: counted, and the creatures take a breather. */
  private _watchHearts(h: number): void {
    if (this._hearts >= 0 && h < this._hearts) {
      if (this._volley.msSinceLand() <= HIT_WINDOW_S * 1000) {
        this._hits++;
        this.calm(AFTER_HIT_HOLD_S * 1000, false);
      }
    }
    this._hearts = h;
  }

  private _clearAll(): void {
    // A creature popped this very frame (a pop that set off a level-up's wash) still earns its bonus.
    for (let i = this._aims.length - 1; i >= 0; i--) {
      const t = (this._aims[i] as Aim).a.t;
      if (t.state === 'flung' || t.state === 'dying') this._cancel(t);
      this._endAim(i);
    }
    this._volley.clear();
  }

  destroy(): void {
    this._marks.destroy();
    this._volley.destroy();
  }
}

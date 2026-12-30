/**
 * RUSH in play: during the waves the villain throws the boss's own missiles at Granny from the corner
 * cage (the same pool, warnings and pop as in a fight, `BossMissiles`); a landed one goes through the
 * jeopardy's own hit (the slam, the heart, the world-one floor), a shot-down one pays and links the
 * chain. Built only for a session dealt into the arm with hearts on.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import { BossMissiles, type Missile } from '../BossMissiles';
import { MISSILE_GOLD } from '../boss.data';
import { ammoFor } from '../ammo/bossAmmo.data';
import { DIVE_S, handsPoint, planFlight, type StageBox } from '../ammo/ammoRules';
import { cornerCageSpot } from '../coldopen/coldOpenHome';
import { floatPaid, hitPay } from '../hitpay/hitPayRules';
import { worldNumber } from '../jeopardy/jeopardyRules';
import type { Jeopardy } from '../jeopardy/Jeopardy';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { playBottom } from '../playArea';
import type { Hittable } from '../controls/fire.types';
import {
  AFTER_HIT_HOLD_S,
  BALLOON_AFTER_S,
  FIRST_GAP_S,
  HIT_WINDOW_S,
  PAIR_GAP_S,
  RUSH_ID_BASE,
  SHOT_GOLD,
} from './rush.data';
import { mayThrow, nextGapMs, rushTier, type RushView } from './rushRules';
import { infoFor } from '../hitlayer/hitSources';
import { throwTell } from '../hitlayer/throwTell';
import { registerThreats } from '../hitlayer/threatRegistry';
import { rushHit } from './rushFunnel';
import { readRushScene, type RushScene } from './rushScene';
import { lagMaxMs } from '../../../systems/lagClamp';

const SHOT_R_PX = 40;
const SIDE = [1, -1] as const;

export class RushDirector {
  private readonly _pool: BossMissiles;
  private readonly _p: RushScene;
  private readonly _world: number;
  /** Ms of play until the next throw may come (counted only while a throw is allowed). */
  private _gapMs: number;
  /** The second of a pair, waiting to leave (ms left), or -1. */
  private _pairMs = -1;
  /** The rush is held this long more (a hit, a retry, a pick or a wash asked), ms. */
  private _holdMs = 0;
  private _clockMs = 0;
  private _frameMs = 0;
  private _lastLandMs = -1e9;
  private _hearts = -1;
  private _hits = 0;
  private _balloonMs = -1;
  private _koWas = false;
  private _waveWas = -1;
  private _waveMs = 0;
  /** One reusable hittable per pool slot. */
  private readonly _slots: Hittable[];
  /** Bombs thrown this world (debug read-out). */
  thrown = 0;
  /** Bombs shot down this world (debug read-out). */
  shot = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    this._p = readRushScene(_scene);
    this._world = worldNumber(this._p.placeId);
    this._pool = new BossMissiles(_scene, ammoFor(this._p.placeId), true, (x) => this._landed(x));
    registerThreats('rush', () => this._pool.list, _scene);
    this._slots = this._pool.list.map((m, i) => ({
      id: RUSH_ID_BASE - i,
      kind: 'prop' as const,
      x: 0,
      y: 0,
      r: SHOT_R_PX,
      ref: { hitAt: () => this._shoot(m) },
    }));
    this._gapMs = FIRST_GAP_S * 1000;
  }

  /** Holds the rush for `ms` (a pick, a level-up wash): nothing is thrown, the clock to the next throw waits. */
  hold(ms: number): void {
    this._holdMs = Math.max(this._holdMs, ms);
  }

  /** Pops every bomb in the air with no pay and no heart (a level-up's wash, a pick opening). */
  clearBombs(): void {
    this._clearAir();
  }

  /** What the water can reach: the bombs in the air. */
  hittables(): Hittable[] {
    const out: Hittable[] = [];
    this._pool.list.forEach((m, i) => {
      const h = this._slots[i];
      if (!m.on || !h) return;
      h.x = m.x;
      h.y = m.y;
      h.r = m.hitR || SHOT_R_PX;
      out.push(h);
    });
    return out;
  }

  /** Bombs in the air now. */
  get inAir(): number {
    return this._pool.list.filter((m) => m.on).length;
  }

  /** One frame: `deltaMs` real ms. */
  update(deltaMs: number): void {
    const j = activeJeopardy();
    const s = this._p.state;
    const dt = s.freezeMs > 0 ? 0 : (Math.min(deltaMs, lagMaxMs()) / 1000) * (s.slowMs > 0 ? 0.4 : 1);
    this._frameMs = dt * 1000;
    this._clockMs += this._frameMs;
    if (!j) return this._pool.clear(() => undefined);
    this._watchHearts(j);
    this._watchKnockOut(j);
    const v = this._view(j);
    // Anything barred clears the air: the boss, the stage, the results, a knock-out.
    if (v.bossNear || v.stageHeld || !v.playing || j.ko.active) this._clearAir();
    this._pool.step(dt, this._clockMs / 1000);
    if (this._balloonMs >= 0 && (this._balloonMs -= dt * 1000) <= 0) {
      this._balloonMs = -1;
      j.spawnHeart();
    }
    if (this._holdMs > 0) this._holdMs -= dt * 1000;
    if (this._pairMs >= 0 && (this._pairMs -= dt * 1000) <= 0) {
      this._pairMs = -1;
      if (!v.bossNear && !v.stageHeld && v.playing && !v.held) this._throw(1);
    }
    // The gap runs from throw to throw whenever the wave allows it (a bomb in the air or a short hold does not stop it).
    if (mayThrow({ ...v, inAir: 0, held: j.ko.active })) this._gapMs -= dt * 1000;
    if (this._pairMs >= 0 || this._gapMs > 0 || !mayThrow(v)) return;
    this._throw(0);
    if (rushTier(this._world).count > 1) this._pairMs = PAIR_GAP_S * 1000;
    this._gapMs = nextGapMs(rushTier(this._world), j.carry.gentle, Math.random);
  }

  private _view(j: Jeopardy): RushView {
    const p = this._p;
    const d = p.director();
    const st = d.stage;
    if (st.wave !== this._waveWas) {
      this._waveWas = st.wave;
      this._waveMs = 0;
    }
    const running = d.phase === 'waves' && st.phase === 'run';
    if (running) this._waveMs += this._frameMs;
    return {
      world: this._world,
      wave: st.inRound,
      inWaves: d.phase === 'waves',
      running,
      runMs: this._waveMs,
      bossNear: p.boss() !== null || d.approaching,
      stageHeld: p.stageHeld(),
      held: this._holdMs > 0 || j.ko.active,
      playing: p.state.mode === 'play' && p.state.live,
      hearts: j.health.hearts,
      hitsInWorld: this._hits,
      inAir: this.inAir,
    };
  }

  /** Throws one bomb from the corner cage at Granny's hands; `n` is its place in a pair. */
  private _throw(n: number): void {
    const j = activeJeopardy();
    if (!j) return;
    const tier = rushTier(this._world);
    const b = this._p.bounds();
    const box: StageBox = {
      left: b.left,
      right: b.right,
      top: b.top,
      lineY: playBottom(),
      bottom: view.bottom,
    };
    const cage = cornerCageSpot(b);
    const to = handsPoint(j.grannyX(), view.bottom);
    const f = planFlight({
      from: { x: cage.x, y: cage.y + cage.h * 0.3 },
      to,
      aimed: true,
      motion: this._pool.def.motion,
      amp: this._pool.def.amp,
      speed: 400,
      tier: { telegraphS: 1, world: this._world },
      box,
      side: SIDE[(this.thrown + n) % 2] ?? 1,
      seed: (this.thrown * 0.37) % 1,
    });
    // The air leg is stretched so the whole flight takes the tier's time (slow enough to shoot down).
    const flight = { ...f, warnS: Math.max(0.6, tier.flightS - DIVE_S) };
    if (this._pool.launch(flight, true)) {
      this.thrown++;
      throwTell(this._p.fx, cage.x, cage.y);
    }
  }

  /** A bomb reached Granny's hands: the jeopardy's own hit decides what it costs. */
  private _landed(x: number): void {
    this._lastLandMs = this._clockMs;
    activeJeopardy()?.missileLanded(x, true, infoFor('rush', this._pool.list, x));
  }

  /** Water knocked one down: its pop, its pay and a link in the chain. */
  private _shoot(m: Missile): void {
    if (!m.on) return;
    const p = this._p;
    const { x, y } = m;
    const now = this._scene.time.now;
    p.combo.hit(now);
    p.audio.hit(now, null, x, view.width);
    this._pool.pop(m);
    p.fx.splash(x, y, 6, 1.1, COLOUR.waterBlue);
    p.fx.ring(x, y, 1.2, this._pool.def.glow);
    p.fx.float(x, y - 56, 'Pop!', '#F5F2E8');
    const mul = activeJeopardy()?.shotDown(m) ?? 1;
    const gold = MISSILE_GOLD * SHOT_GOLD * mul + hitPay(p.combo.chain);
    floatPaid(p.fx, x, y - 24, p.hits.pay(gold, x, y));
    p.audio.accent('cheer');
    this.shot++;
  }

  /** A heart lost soon after a bomb landed is the bomb's: counted, reported once, a balloon follows, the rush waits. */
  private _watchHearts(j: Jeopardy): void {
    const h = j.health.hearts;
    if (this._hearts >= 0 && h < this._hearts) {
      if (this._clockMs - this._lastLandMs <= HIT_WINDOW_S * 1000) {
        this._hits++;
        rushHit();
        if (h > 0) this._balloonMs = BALLOON_AFTER_S * 1000;
        this.hold(AFTER_HIT_HOLD_S * 1000);
      }
    }
    this._hearts = h;
  }

  /** After a knock-out's retry in the waves, the wave starts again and the rush waits a moment. */
  private _watchKnockOut(j: Jeopardy): void {
    const ko = j.ko.active;
    if (this._koWas && !ko) {
      this.hold(AFTER_HIT_HOLD_S * 1000);
      if (this._p.boss() === null) this._p.restartWave();
      this._waveMs = 0;
    }
    this._koWas = ko;
  }

  private _clearAir(): void {
    this._pairMs = -1;
    this._pool.clear((m) => this._p.fx.splash(m.x, m.y, 5, 1));
  }

  destroy(): void {
    this._pool.destroy();
  }
}

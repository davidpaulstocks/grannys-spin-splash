/**
 * HOLD THE LINE in play: a creature left unsplashed on the wall for `OUTSTAY_S` turns and dives at Granny
 * when the budget has room (`DiveVolley`), and one that got away first (`noteEscaper`) may come back half
 * a second later as a dive. Also keeps the pace: up
 * for a wave held without losing a heart, down for each heart lost.
 */

import type Phaser from 'phaser';

import { breakthroughSession } from '../../../systems/btSession';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { Hittable } from '../controls/fire.types';
import { first10Used } from '../first10/first10State';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { readRushScene, type RushScene } from '../rush/rushScene';
import { isSetPieceMove } from '../setpiece/setPieceMoves';
import { bakeShooterArt } from '../shooters/shooterArt';
import { DiveVolley, type Runaway } from './DiveVolley';
import type { TargetField } from '../TargetField';
import { CALM_HOLD } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { isPosted } from '../launchers/payloads/creatureHold';
import { HOLD_HIT_WINDOW_S, OUTSTAY_S, RETURN_AFTER_S } from './hold.data';
import { holdEvent } from './holdFunnel';
import {
  canDive,
  clampPace,
  divesAllowed,
  hasRoom,
  holdTier,
  mayDive,
  stepPace,
  wantsDive,
} from './holdRules';
import {
  diveTaught,
  holdPace,
  markDiveTaught,
  placeRestarted,
  setHoldPace,
  setPlaceRestarted,
} from './holdState';

const MAX_STEP_MS = 50;
/** The world's speed in the slow beat after a perfect or a hit (as the bombs fly). */
const SLOW_SCALE = 0.4;

export class HoldDirector {
  private readonly _p: RushScene;
  private readonly _world: number;
  private readonly _volley: DiveVolley;
  /** Got away and due back at `atMs`. */
  private readonly _due: { who: Runaway; atMs: number }[] = [];
  /** How long each creature has been on the wall unsplashed, s, and whether it is one that dives (rolled once). */
  private readonly _stay = new WeakMap<CarnivalTarget, { s: number; dives: boolean | null }>();
  private readonly _field: () => TargetField;
  private _clockMs = 0;
  private _placeMs = 0;
  private _lastS = -1e9;
  private _holdMs = 0;
  private _allowed = false;
  private _hearts = -1;
  private _lostInWave = false;
  private _cleared = 0;
  private _koWas = false;
  /** Debug counts: creatures that got away while dives were allowed, and the hearts dives took. */
  private _away = 0;
  private _turned = 0;
  private _hits = 0;

  constructor(scene: Phaser.Scene) {
    bakeShooterArt(scene);
    this._p = readRushScene(scene);
    this._field = () => (scene as unknown as { _field: TargetField })._field;
    this._world = worldNumber(this._p.placeId);
    this._volley = new DiveVolley(scene, this._p, this._world);
  }

  hittables(): Hittable[] {
    return this._volley.hittables();
  }

  get threats(): DiveVolley['threats'] {
    return this._volley.threats;
  }

  /** The dives in the air, soonest to land first. */
  dives(): ReturnType<DiveVolley['list']> {
    return this._volley.list();
  }

  /** Holds new dives for `ms`; with `clear` those on their way go too (no pay, no heart). */
  calm(ms: number, clear: boolean): void {
    this._holdMs = Math.max(this._holdMs, ms);
    if (clear) this._clearAll();
  }

  /** Sets the pace (debug). */
  setPace(n: number): void {
    setHoldPace(clampPace(n));
  }

  info(): Record<string, number | boolean> {
    return {
      world: this._world,
      pace: holdPace(),
      allowed: this._allowed,
      away: this._away,
      turned: this._turned,
      due: this._due.length,
      inAir: this._volley.inAir,
      thrown: this._volley.thrown,
      shot: this._volley.shot,
      phews: this._volley.phews,
      landed: this._volley.landed,
      hits: this._hits,
      taught: diveTaught(),
    };
  }

  /** `t` left the wall alive (it is destroyed this same frame, so what is needed is read now). */
  escaped(t: CarnivalTarget): void {
    if (!this._allowed) return;
    if (!ordinary(t)) return;
    this._away++;
    const nowS = this._clockMs / 1000;
    const state = this._budget();
    const tier = holdTier(this._world);
    // The first ever is certain: it is the lesson.
    const rng = diveTaught() ? Math.random : (): number => 0;
    if (!mayDive(state, nowS, tier, holdPace(), rng)) return;
    this._lastS = nowS;
    this._due.push({ who: runaway(t, false), atMs: this._clockMs + RETURN_AFTER_S * 1000 });
  }

  /** Makes the creature `t` dive now, whatever the budget says (debug). */
  force(t: CarnivalTarget): boolean {
    return this._turn(t);
  }

  private _budget(): { inAir: number; lastS: number } {
    return { inAir: this._volley.inAir + this._due.length, lastS: this._lastS };
  }

  /** Counts the time each creature has stood unsplashed; the longest there of those that dive goes when there is room. */
  private _watchWall(dt: number): void {
    const tier = holdTier(this._world);
    let next: CarnivalTarget | null = null;
    let longest = 0;
    for (const t of this._field().list) {
      if (!t.alive || t.state !== 'live' || !t.m.entered || t.hits > 0 || t.loot > 0) continue;
      if (t.m.leaving || isPosted(t) || !ordinary(t)) continue;
      const stay = this._stay.get(t) ?? { s: 0, dives: null };
      stay.s += dt;
      this._stay.set(t, stay);
      if (stay.s < pick(OUTSTAY_S, CALM_HOLD.outstayS) || !this._allowed) continue;
      stay.dives ??= wantsDive(tier, holdPace(), Math.random);
      if (!stay.dives || stay.s <= longest) continue;
      longest = stay.s;
      next = t;
    }
    if (next && hasRoom(this._budget(), this._clockMs / 1000, tier, holdPace())) this._turn(next);
  }

  /** `t` turns on the wall and dives: the field lets it go this same frame, neither splashed nor escaped. */
  private _turn(t: CarnivalTarget): boolean {
    if (!this._send(runaway(t, true))) return false;
    t.alive = false;
    this._lastS = this._clockMs / 1000;
    this._turned++;
    return true;
  }

  update(deltaMs: number): void {
    const j = activeJeopardy();
    const s = this._p.state;
    const dt =
      s.freezeMs > 0
        ? 0
        : (Math.min(deltaMs, MAX_STEP_MS) / 1000) * (s.slowMs > 0 ? SLOW_SCALE : 1);
    this._clockMs += dt * 1000;
    if (!j) return this._clearAll();
    this._watch(j.health.hearts, j.ko.active);
    const d = this._p.director();
    const bossNear = this._p.boss() !== null || d.approaching;
    const stageHeld = this._p.stageHeld();
    const playing = s.mode === 'play' && s.live;
    if (this._holdMs > 0) this._holdMs -= dt * 1000;
    if (playing && !stageHeld && d.phase === 'waves') this._placeMs += dt * 1000;
    if (bossNear || stageHeld || !playing || j.ko.active) this._clearAll();
    this._allowed = divesAllowed(
      {
        world: this._world,
        wave: d.stage.inRound,
        newcomer: first10Used(),
        sessionS: breakthroughSession().liveMs / 1000,
        placeS: this._placeMs / 1000,
        inWaves: d.phase === 'waves',
        bossNear,
        stageHeld,
        held: this._holdMs > 0 || j.ko.active,
        playing,
      },
      holdTier(this._world),
    );
    this._watchWall(dt);
    while (this._due[0] && this._due[0].atMs <= this._clockMs) {
      const next = this._due.shift();
      if (next) this._send(next.who);
    }
    this._volley.step(dt, this._clockMs / 1000);
  }

  private _send(who: Runaway): boolean {
    const teach = !diveTaught();
    if (!this._volley.send(who, holdTier(this._world).flightS, holdPace(), teach)) return false;
    markDiveTaught();
    holdEvent('dive');
    return true;
  }

  /** The hearts, the waves held, the knock-out and the first shot after a restart. */
  private _watch(hearts: number, ko: boolean): void {
    const s = this._p.state;
    if (this._hearts >= 0 && hearts < this._hearts) {
      this._lostInWave = true;
      setHoldPace(stepPace(holdPace(), 'heart'));
      if (this._volley.msSinceLand() <= HOLD_HIT_WINDOW_S * 1000) {
        this._hits++;
        holdEvent('hit');
      }
    }
    this._hearts = hearts;
    if (s.wavesCleared > this._cleared) {
      if (!this._lostInWave) setHoldPace(stepPace(holdPace(), 'clean'));
      this._lostInWave = false;
    }
    this._cleared = s.wavesCleared;
    if (ko && !this._koWas && !this._p.boss()) holdEvent('ko');
    this._koWas = ko;
    if (placeRestarted() && s.ownShots > 0) {
      setPlaceRestarted(false);
      holdEvent('again');
    }
  }

  private _clearAll(): void {
    this._due.length = 0;
    this._volley.clear();
  }

  destroy(): void {
    this._volley.destroy();
  }
}

/** An ordinary creature, one that may dive (`canDive`). */
function ordinary(t: CarnivalTarget): boolean {
  const setPiece =
    t.m.show !== undefined || t.def.art.type === 'baked' || isSetPieceMove(t.def.behaviour);
  return canDive({ kind: t.def.kind, boss: t.isBoss, hosted: !!t.host, setPiece });
}

/** What a dive keeps of the creature: its picture, where it went, and turned round to face back in. */
function runaway(t: CarnivalTarget, onWall: boolean): Runaway {
  return {
    key: t.image.texture.key,
    x: t.x,
    y: t.y,
    size: t.size,
    flipX: onWall ? t.image.flipX : !t.image.flipX,
    onWall,
    gold: t.def.gold,
  };
}

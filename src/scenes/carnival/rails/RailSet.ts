/**
 * The swoopers of a round (the rails' replacement): now and then a big caricature of a musician
 * swoops across the stage on a varied path and must be hit until it plays a full solo before it
 * leaves. It is announced by a warning arrow and a swell, pays well when won and just sulks off,
 * with no penalty, when missed. Never during the boss or the cage's last stand; the scene creates
 * one and calls `update` per frame and `hittables` when it builds what a bolt may hit.
 */

import { calmNow } from '../calm/calmRules';
import { bigStarted, mayStart } from '../moments/busyBudget';
import type Phaser from 'phaser';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { Bounds, Rng } from '../behaviours';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { Hittable } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import { goldMultiplier } from '../carnivalRules';
import { leaderKey, leaderSketchKey } from '../carnivalLoad';
import type { CarnivalState } from '../carnivalState';
import { setRailAssist } from './railAssist';
import { placeIndexOf } from './railIcons';
import { payFor, type Pt, type Zone } from './railRules';
import {
  MISS_WORD,
  MUZZLE_BELOW_BOTTOM,
  MUZZLE_CLEAR,
  SECOND_DELAY_MS,
  SWOOP_FIRST_MS,
  SWOOP_MAX_ALIVE,
} from './swoop.data';
import {
  chooseSwoop,
  nextGapMs,
  pickIcon,
  pickMotion,
  swooperId,
  wantsSecond,
  type SwoopKind,
} from './swoopRules';
import { swoopSendOff, swoopSplash, swoopStreak } from './swoopSendOff';
import { swoopCast } from './swoopCast';
import { GreatGongDirector } from '../greatgong/GreatGongDirector';
import type { TargetField } from '../TargetField';
import { Swooper } from './Swooper';
import { floatPaid } from '../hitpay/hitPayRules';
import { setDebugHook } from '../../../utils/debugHook';

export interface RailHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly placeId: string;
  readonly audio: CarnivalAudio;
  fx(): CarnivalFx;
  hits(): CarnivalHits;
  bounds(): Bounds;
  field(): TargetField;
  pace(): number;
  zones(): Zone[];
  /** Where the blaster fires from (the aim leads a swooper to there). */
  muzzle(): Pt | null;
}

interface Later {
  left: number;
  run(): void;
}

export class RailSet {
  private _swoopers: Swooper[] = [];
  private _liveMs = 0;
  private _round: number;
  private _gapLeft = 0;
  private _secondLeft = -1;
  private _prevKind: SwoopKind | null = null;
  private _prevIcon = -1;
  private _count = 0;
  private _later: Later[] = [];
  private _sinceSwoop = 1e9;
  private readonly _great: GreatGongDirector;
  private readonly _idx: number;
  private readonly _rng: Rng = Math.random;

  constructor(private readonly _h: RailHost) {
    this._round = _h.state.round;
    this._idx = placeIndexOf(_h.placeId);
    this._great = new GreatGongDirector(_h);
    setDebugHook('__swoopDebug', {
      list: () =>
        this._swoopers.map((s) => ({
          phase: s.phase,
          kind: s.plan.kind,
          x: s.x,
          y: s.y,
          play: s.play,
          hits: s.hits,
          cap: s.cap,
          won: s.won,
          u: s.progress,
          r: s.plan.r,
          hitR: s.hitR,
          assist: s.assistEntry(this._muzzle()),
        })),
      now: () => this._spawn(),
      hit: (i = 0) => {
        const s = this._swoopers[i];
        if (s) this._strike(s, s.x, s.y);
      },
      liveMs: () => this._liveMs,
    });
  }

  /** What bolts may hit now: the swoopers that are in flight on screen. */
  hittables(): Hittable[] {
    return [
      ...this._swoopers.filter((s) => s.hittable).map((s) => s.hit),
      ...this._great.hittables(),
    ];
  }

  /**
   * One frame. `dtS` is world seconds; `retreat` is true while the boss or the cage's final has the
   * stage. Live play is counted here, and a new round starts the count again.
   */
  update(dtS: number, retreat: boolean): void {
    const s = this._h.state;
    if (s.round !== this._round) {
      this._round = s.round;
      this.reset();
    }
    if (s.live && s.mode === 'play') this._liveMs += dtS * 1000;
    const active = !retreat && s.mode === 'play';
    if (!active) for (const sw of this._swoopers) sw.retreat();
    else if (this._liveMs >= SWOOP_FIRST_MS) this._schedule(dtS * 1000);
    this._runLater(dtS * 1000);
    for (const sw of this._swoopers) {
      sw.update(dtS);
      swoopStreak(this._h, sw, dtS);
      if (sw.phase === 'done' && sw.missed) this._miss(sw);
    }
    this._swoopers = this._swoopers.filter((sw) => {
      if (sw.phase !== 'done') return true;
      sw.destroy();
      return false;
    });
    this._sinceSwoop = this._swoopers.length > 0 ? 0 : this._sinceSwoop + dtS * 1000;
    this._great.update(dtS, {
      retreat,
      swoopers: this._swoopers.length,
      sinceSwooperMs: this._sinceSwoop,
    });
    const muzzle = this._muzzle();
    setRailAssist([...this._swoopers, this._great].flatMap((sw) => sw.assistEntry(muzzle) ?? []));
  }

  /** Puts them away and starts the live count again (a round ended or began). */
  reset(): void {
    for (const sw of this._swoopers) sw.destroy();
    this._swoopers = [];
    this._later = [];
    this._great.reset();
    this._liveMs = 0;
    this._gapLeft = 0;
    this._secondLeft = -1;
    setRailAssist([]);
  }

  destroy(): void {
    this.reset();
    this._great.destroy();
    setDebugHook('__swoopDebug', undefined);
  }

  private _muzzle(): Pt {
    return this._h.muzzle() ?? { x: view.centreX, y: view.bottom - MUZZLE_BELOW_BOTTOM };
  }

  private _schedule(dtMs: number): void {
    if (this._secondLeft >= 0) {
      this._secondLeft -= dtMs;
      if (this._secondLeft < 0 && this._swoopers.length < SWOOP_MAX_ALIVE) this._spawn(true);
    }
    this._gapLeft -= dtMs;
    if (this._gapLeft > 0 || this._swoopers.length > 0 || this._great.busy) return;
    if (!mayStart('swoop')) return;
    this._spawn();
  }

  /** Plans a crossing and starts its warning. A lane that finds no room puts the swoop off a second. */
  private _spawn(second = false): void {
    const h = this._h;
    const cast = swoopCast(h.placeId, this._idx).filter((c) =>
      h.scene.textures.exists(leaderKey(c.id)),
    );
    const plan = chooseSwoop(
      this._prevKind,
      this._idx,
      h.bounds(),
      { left: view.left, right: view.right },
      h.zones(),
      this._rng,
      Math.min(this._muzzle().y - MUZZLE_CLEAR, h.bounds().bottom),
    );
    if (!plan || cast.length === 0) {
      this._gapLeft = 1000;
      return;
    }
    const pick = pickIcon(this._prevIcon, cast.length, this._rng);
    const who = cast[pick];
    if (!who) return;
    this._prevKind = plan.kind;
    this._prevIcon = pick;
    const sw: Swooper = new Swooper(
      h.scene,
      plan,
      { happy: leaderKey(who.id), sketch: leaderSketchKey(who.id) },
      who.seat,
      pickMotion(this._rng),
      this._idx,
      swooperId(this._count++),
      { left: view.left, right: view.right },
      { hitAt: (x: number, y: number) => this._strike(sw, x, y) },
    );
    this._swoopers.push(sw);
    this._announce(sw);
    bigStarted('swoop');
    if (!second) {
      this._gapLeft = nextGapMs(this._rng);
      this._secondLeft = !calmNow() && wantsSecond(this._idx, this._rng) ? SECOND_DELAY_MS : -1;
    }
  }

  /** The warning: a glint at the entry edge and a swell of its instrument. */
  private _announce(sw: Swooper): void {
    const h = this._h;
    const edgeX = sw.plan.dir > 0 ? view.left + 70 : view.right - 70;
    const y = sw.y;
    const entryY = Math.max(view.top + 120, Math.min(view.bottom - 220, y));
    h.fx().ring(edgeX, entryY, 1.6, COLOUR.sunnyGold);
    h.audio.accent('powerup');
    h.audio.hit(h.scene.time.now, sw.seat, edgeX, view.width);
    this._after(500, () => h.audio.hit(h.scene.time.now, sw.seat, edgeX, view.width));
    this._after(900, () => h.audio.hit(h.scene.time.now, sw.seat, edgeX, view.width));
  }

  private _after(ms: number, run: () => void): void {
    this._later.push({ left: ms, run });
  }

  private _runLater(dtMs: number): void {
    for (const l of this._later) l.left -= dtMs;
    const due = this._later.filter((l) => l.left <= 0);
    this._later = this._later.filter((l) => l.left > 0);
    for (const l of due) l.run();
  }

  /** It left sulking: a word, no penalty. */
  private _miss(sw: Swooper): void {
    sw.missed = false;
    const p = sw.exitPoint();
    this._h.fx().float(p.x, Math.max(view.top + 160, p.y), MISS_WORD, '#B8B8C8');
  }

  /** A bolt reached `sw` at (x, y): one more splash toward its cap (a note, building a tune), the chain goes on, a small lump is paid, and its last splash sends it off with the solo's full pay. */
  private _strike(sw: Swooper | undefined, x: number, y: number): void {
    if (!sw || !sw.hittable) return;
    const h = this._h;
    const fx = h.fx();
    const full = sw.strike();
    const chain = h.hits().railHit(sw.seat, x, y);
    const gold = Math.max(1, Math.round(payFor(sw.play) * goldMultiplier(chain)));
    // The word is what the counter gained (the pay share and the launcher's multiple applied).
    floatPaid(fx, sw.x, sw.y - sw.plan.r * 1.4, h.hits().pay(gold, sw.x, sw.y));
    fx.ring(sw.x, sw.y, 1.2, COLOUR.waterBlue);
    h.audio.accent('combo', 1 + Math.floor(sw.play / 25));
    swoopSplash(h, sw);
    if (full) swoopSendOff(h, sw, chain, (ms, run) => this._after(ms, run), this._idx);
  }
}

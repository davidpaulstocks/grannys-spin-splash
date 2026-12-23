/**
 * The Great Gong's director (owned by the rail set): once the run is past wave two, about every 35 to 50 s
 * of live play a huge gong floats across the stage, never in a boss, the cage, a wave's intro or with a
 * swooper about. Struck anywhere it sets the whole screen ringing: shockwave rings, a flash, a shake, a coin
 * rain and every target on the wall knocked and hit; missed it glides off with a sad note and costs nothing.
 */

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { goldMultiplier } from '../carnivalRules';
import type { Hittable } from '../CarnivalFire';
import { placeIndexOf } from '../rails/railIcons';
import type { RailHost } from '../rails/RailSet';
import type { Pt } from '../rails/railRules';
import { MUZZLE_BELOW_BOTTOM, MUZZLE_CLEAR } from '../rails/swoop.data';
import { GreatGong } from './GreatGong';
import { GreatGongSound } from './GreatGongSound';
import { loadGongPicture } from './greatGongArt';
import { playShockwave } from './GreatGongFx';
import { renderStrikeStats } from './greatGongSynth';
import { gongWave } from '../setpiece/setPieceRules';
import { GG_BURST_COINS, GG_MISS_WORD, GG_RAIN_COINS, GG_WORD, GG_WORD_MS } from './greatGong.data';
import { shoutBanner } from '../words/bannerShout';
import { firstDelayMs, gongPay, knockPlan, mayStart, nextGapMs, planGong } from './greatGongRules';
import { setDebugHook } from '../../../utils/debugHook';
import { formatCount } from '../../../utils/formatCount';

/** What the rail set tells the director each frame. */
export interface GongFrame {
  readonly retreat: boolean;
  readonly swoopers: number;
  readonly sinceSwooperMs: number;
}

interface Later {
  left: number;
  run(): void;
}

export class GreatGongDirector {
  private _gong: GreatGong | null = null;
  private _armed = false;
  /** The lap a gong has already come in (one a lap). */
  private _firedRound = -1;
  private _gapLeft = 0;
  private _later: Later[] = [];
  private _round: number;
  private readonly _idx: number;
  private readonly _sound = new GreatGongSound();
  private readonly _rng = Math.random;

  constructor(private readonly _h: RailHost) {
    this._round = _h.state.round;
    this._idx = placeIndexOf(_h.placeId);
    loadGongPicture(_h.scene);
    setDebugHook('__greatGongDebug', {
      now: () => this._spawn(),
      strike: () => this._strike(this._gong ?? undefined),
      state: () => ({
        armed: this._armed,
        gapLeft: this._gapLeft,
        phase: this._gong?.phase ?? null,
        x: this._gong?.x,
        y: this._gong?.y,
        hitR: this._gong?.hitR,
        struck: this._gong?.struck,
      }),
      audio: () => renderStrikeStats(),
    });
  }

  /** A gong is in the air (the swoopers wait for it). */
  get busy(): boolean {
    return this._gong !== null;
  }

  /** What a bolt may hit now. */
  hittables(): Hittable[] {
    return this._gong?.hittable ? [this._gong.hit] : [];
  }

  /** The aim assist's entry for the gong, if it can be struck. */
  assistEntry(muzzle: Pt): { id: number; t: { x: number; y: number; r: number } } | null {
    return this._gong?.assistEntry(muzzle) ?? null;
  }

  /** One frame (`dtS` world seconds). */
  update(dtS: number, f: GongFrame): void {
    const h = this._h;
    const s = h.state;
    if (s.round !== this._round) {
      this._round = s.round;
      this._armed = false;
      this.reset();
    }
    const playing = s.mode === 'play' && s.live && !s.coldOpenHolds;
    if (!this._armed && playing && this._planned() && this._firedRound !== s.round) {
      this._armed = true;
      this._gapLeft = firstDelayMs(this._rng);
    }
    if (this._armed && playing && !this._gong) {
      this._gapLeft -= dtS * 1000;
      if (this._gapLeft <= 0 && this._canStart(f, playing)) this._spawn();
    }
    this._runLater(dtS * 1000);
    const g = this._gong;
    if (!g) return;
    if (f.retreat || s.mode !== 'play') g.retreat();
    const was = g.phase;
    g.update(dtS);
    if (g.phase === 'fly') {
      const m = g.hum;
      this._sound.hum(m.level, m.pan);
    }
    if (g.phase === 'done') {
      if (!g.struck && was === 'fly') this._missed(g);
      this._sound.humStop();
      g.destroy();
      this._gong = null;
    }
  }

  /** Puts a gong away (a round ended or began); the schedule stays armed. */
  reset(): void {
    this._gong?.destroy();
    this._gong = null;
    this._later = [];
    this._sound.humStop(150);
  }

  destroy(): void {
    this.reset();
    setDebugHook('__greatGongDebug', undefined);
  }

  /** Whether the wave being played is the one this world's plan gives the Gong. */
  private _planned(): boolean {
    const s = this._h.state;
    return gongWave(this._h.placeId, s.round) === s.waveInRound;
  }

  private _canStart(f: GongFrame, playing: boolean): boolean {
    const bossOnWall = this._h.field().list.some((t) => t.isBoss && t.alive);
    return mayStart({
      roundMs: this._h.state.roundMs,
      inPlannedWave: this._planned(),
      sinceFeatureMs: this._h.state.roundMs - this._h.state.featureBusyAt,
      retreat: f.retreat,
      playing,
      bossOnWall,
      swoopers: f.swoopers,
      sinceSwooperMs: f.sinceSwooperMs,
      gongUp: this._gong !== null,
    });
  }

  private _muzzle(): Pt {
    return this._h.muzzle() ?? { x: view.centreX, y: view.bottom - MUZZLE_BELOW_BOTTOM };
  }

  /** Plans a crossing and starts its warning; a stage with no room puts it off a second. */
  private _spawn(): void {
    const h = this._h;
    if (this._gong) return;
    const plan = planGong(
      this._idx,
      h.bounds(),
      { left: view.left, right: view.right },
      h.zones(),
      this._rng,
      this._muzzle().y - MUZZLE_CLEAR,
    );
    if (!plan) {
      this._gapLeft = 1000;
      return;
    }
    const gong = new GreatGong(
      h.scene,
      plan,
      { left: view.left, right: view.right },
      {
        hitAt: () => this._strike(gong),
      },
    );
    this._gong = gong;
    this._firedRound = this._h.state.round;
    this._armed = false;
    this._gapLeft = nextGapMs(this._rng);
    this._sound.warn(gong.entrySide);
    h.audio.accent('powerup');
    h.fx().ring(
      gong.entrySide < 0 ? view.left + 70 : view.right - 70,
      Math.max(gong.y, 150),
      1.6,
      COLOUR.sunnyGold,
    );
  }

  private _missed(g: GreatGong): void {
    this._sound.miss(-g.entrySide);
    const x = g.entrySide < 0 ? view.right - 90 : view.left + 90;
    this._h.fx().float(x, Math.max(view.top + 170, g.y), GG_MISS_WORD, '#B8B8C8');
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

  /** The gong was struck: the whole screen rings. */
  private _strike(g: GreatGong | undefined): void {
    if (!g || !g.hittable) return;
    const h = this._h;
    const fx = h.fx();
    g.strike();
    const { x, y } = g;
    const chain = h.hits().railHit(null, x, y);
    const gold = Math.round(gongPay(this._idx) * goldMultiplier(chain));
    const paid = h.hits().pay(gold, x, y);
    this._sound.humStop(300);
    this._sound.strike(g.hum.pan);
    h.audio.accent('cheer');
    h.audio.accent('full', 5);
    playShockwave(h.scene, x, y);
    fx.kick(true);
    fx.coinRain(GG_RAIN_COINS);
    fx.coins(x, y, GG_BURST_COINS);
    fx.confetti(x, y, 30);
    // The strike's own word takes the banner from whatever the chain just said (it outranks it).
    shoutBanner(GG_WORD, '#FFC93C', GG_WORD_MS);
    fx.float(x, y + 20, `+${formatCount(paid, 6)}`, '#FFC93C', false);
    this._knockEverything({ x, y });
  }

  /** Every solid target on the wall, nearest first in a ripple, is pushed away and takes a hit. */
  private _knockEverything(origin: Pt): void {
    const h = this._h;
    const list = h.field().list;
    const plan = knockPlan(list, origin);
    for (const k of plan) {
      const t = list[k.index];
      if (!t) continue;
      this._after(k.delayMs, () => {
        if (!t.solid || !h.field().list.includes(t)) return;
        h.hits().hitTarget(t, 0.4 * t.hitRadius, t.x, t.y, k.dx, k.dy, false);
      });
    }
  }
}

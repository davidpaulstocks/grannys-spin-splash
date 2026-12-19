/**
 * Sends the Concert's thrown musicians: a bonus WAVE every minute or so (a burst of the band's own
 * musicians lobbed up so their peaks land on the beat, a sour dud or two among them to leave alone,
 * a combo for hits in quick succession, a flourish at the end) and, from the second place, a lone
 * WHIZZER or FALLER now and then. Hits pay, answer in the musician's own instrument and fill its
 * seat. The schedule is pure (flyerRules.ts); a wave never starts while something else is on.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { SPRITE_KEYS } from '../../../../assets/keys';
import { LOW_POWER } from '../../../../config';
import { wallAreaFor } from '../../../../entities/world/wallBuilder';
import { setLeadGain } from '../../../../entities/waterParticle/leadAim';
import {
  earlyWaveStarted,
  singleStarted,
  waveStarted,
} from '../../../../systems/waveFunnel';
import type { ConcertKit } from '../../concertKit.types';
import {
  EARLY_PAY_FULL_BY_MS,
  EARLY_WAVE_HIT_SCALE,
  EARLY_WAVE_SPACING_MS,
} from '../early/early.data';
import { EarlyPurse } from '../early/EarlyPurse';
import { earlyPayScale, earlyWaveNotes, earlyWaves, leadGainAt } from '../early/earlyScript';
import {
  MAX_FLYERS_ALIVE,
  MAX_FLYERS_LOW_POWER,
  WAVE_LEAD_IN_MS,
  type FlyerKind,
} from './flyer.data';
import {
  buildFaller,
  buildWave,
  buildWhizzer,
  seeded,
  waveNotes,
  waveOutcome,
  type Launch,
} from './flyerRules';
import { openingFlyers, stepFlyers, type FlyerClock } from './flyerSchedule';
import { Flyer } from './Flyer';
import type { FlyerTarget } from './FlyerPort';
import { payHit } from './flyerHit';
import { PopupRunner } from './PopupRunner';
import { settleWave } from './waveFinish';
import { ghostDots, shimmer } from './waveGhosts';

const GHOST_DOTS = 5;
const GHOST_DOTS_LOW = 2;

interface Wave {
  readonly launches: readonly Launch[];
  readonly startedAt: number;
  readonly ghosts: Phaser.GameObjects.Image[][];
  readonly notes: number;
  spawned: number;
  hit: number;
  dudHits: number;
  combo: { count: number; lastAt: number };
  treatSent: boolean;
}

export class FlyerDirector {
  private _clock: FlyerClock;
  private _wave: Wave | null = null;
  private readonly _flyers: Flyer[] = [];
  private readonly _targets = new Map<FlyerTarget, Flyer>();
  private readonly _rand: () => number;
  private readonly _area;
  private readonly _beatMs: number;
  private readonly _popups: PopupRunner;
  private readonly _purse: EarlyPurse;
  private _sentWaves = 0;
  private _playMs = 0;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _placeIndex: number,
    bpm: number,
    private readonly _third: () => number,
    seed = Date.now(),
  ) {
    this._rand = seeded(seed);
    this._area = wallAreaFor(_kit.wall.world);
    this._beatMs = 60000 / Math.max(40, bpm);
    this._clock = openingFlyers(_placeIndex);
    bakeFlyerArt(_kit.scene);
    this._purse = new EarlyPurse(_placeIndex);
    this._popups = new PopupRunner(
      _kit.scene,
      _placeIndex,
      this._area,
      this._beatMs,
      this._rand,
      (launch, pick) => this._spawn(launch, pick),
    );
    _kit.flyers.onHit = (t) => this._onHit(t);
    _kit.flyers.finger = () => _kit.input.isTouchAim();
    _kit.scene.events.once('shutdown', () => this.destroy());
  }

  /** True while a wave is on. */
  get waveOut(): boolean {
    return this._wave !== null;
  }

  private get anyOutExceptPopups(): boolean {
    return this._wave !== null || this._flyers.length > 0;
  }

  private _visitorOut(): boolean {
    const v = this._kit.visitors;
    return v.hasLive('treat') || v.hasLive('sitter') || v.hasLive('blocker');
  }

  /** True while a wave, a pop-up or any thrown musician is out: nothing else should start. */
  get anyOut(): boolean {
    return this._wave !== null || this._popups.out || this._flyers.length > 0;
  }

  /** The first minute's pop-ups sent so far (dev tools and tests). */
  get popupsSent(): number {
    return this._popups.sent;
  }

  /** What is in flight (dev tools and tests). */
  get report(): {
    wave: { notes: number; hit: number; dudHits: number; combo: number } | null;
    flyers: string[];
  } {
    const w = this._wave;
    return {
      wave: w ? { notes: w.notes, hit: w.hit, dudHits: w.dudHits, combo: w.combo.count } : null,
      flyers: this._flyers.map((f) => f.launch.kind),
    };
  }

  /**
   * One frame. `blocked` says something else owns the stage (an enemy, an offer, a climax, the bus, a
   * guest or a front); `ladderHold` is the new-player surprise ladder holding events back, which
   * the Garden's first-minutes script ignores (it is part of that ladder's opening).
   */
  update(playMs: number, live: boolean, blocked: boolean, ladderHold = false): void {
    const now = this._kit.scene.time.now;
    this._playMs = playMs;
    setLeadGain(leadGainAt(this._placeIndex, playMs));
    const early = earlyWaves(this._placeIndex, playMs);
    const held = blocked || (ladderHold && !early) || (early && this._visitorOut());
    if (live) {
      const next = stepFlyers(
        this._clock,
        {
          playMs,
          blocked: held || this._popups.out,
          waveOut: this._wave !== null,
          singleOut: this._flyers.some((f) => f.launch.kind !== 'lob' && f.launch.kind !== 'dud'),
        },
        this._rand,
      );
      this._clock = next.clock;
      if (next.send === 'wave') this.sendWave();
      else if (next.send === 'single') this.sendSingle(this._rand() < 0.5 ? 'whizzer' : 'faller');
    }
    this._popups.update(playMs, live, held || this.anyOutExceptPopups, now);
    this._advanceWave(now);
    for (const f of [...this._flyers]) {
      if (f.hit) continue;
      f.update(now);
      if (f.done) this._drop(f);
    }
    this._publish(now);
    this._finishWave();
  }

  /** Starts a wave now (the schedule's or the dev tools'); false when one is out. */
  sendWave(): boolean {
    if (this._wave) return false;
    const early = earlyWaves(this._placeIndex, this._playMs);
    const opening = early
      ? {
          notes: earlyWaveNotes(this._placeIndex, this._sentWaves, waveNotes(this._placeIndex)),
          spacingMs: EARLY_WAVE_SPACING_MS,
          hitScale: EARLY_WAVE_HIT_SCALE,
        }
      : undefined;
    const launches = buildWave(this._placeIndex, this._area, this._beatMs, this._rand, opening);
    const now = this._kit.scene.time.now;
    const dots = LOW_POWER ? GHOST_DOTS_LOW : GHOST_DOTS;
    this._sentWaves++;
    this._wave = {
      launches,
      startedAt: now,
      ghosts: launches.map((l) => ghostDots(this._kit.scene, l, dots)),
      notes: launches.filter((l) => l.kind === 'lob').length,
      spawned: 0,
      hit: 0,
      dudHits: 0,
      combo: { count: 0, lastAt: Number.NEGATIVE_INFINITY },
      // The early waves bring no treat of their own: the ladder's treat is the first minutes' one.
      treatSent: early,
    };
    if (early) earlyWaveStarted();
    // The drum roll leans into the first throw.
    audioOrchestra.onFrenzyNear();
    waveStarted();
    return true;
  }

  /** Sends one whizzer or faller now; false when something is out or the cap is reached. */
  sendSingle(kind: Extract<FlyerKind, 'whizzer' | 'faller'>): boolean {
    if (this._flyers.length >= this._cap()) return false;
    const launch =
      kind === 'whizzer'
        ? buildWhizzer(this._area, this._rand)
        : buildFaller(this._area, this._rand);
    this._spawn(launch, Math.floor(this._rand() * 1000));
    singleStarted(kind);
    return true;
  }

  /** The third-star figure early events are paid from: a tenth of it in the first minutes, easing to the whole. */
  private _scaledThird(): number {
    return this._third() * earlyPayScale(this._placeIndex, this._playMs);
  }

  /** Clips an early event's pay to the first minutes' purse; the identity once they are past. */
  private _clip(): (pay: number) => number {
    const early = this._placeIndex === 0 && this._playMs < EARLY_PAY_FULL_BY_MS;
    return early ? (pay) => this._purse.clip(pay) : (pay) => pay;
  }

  private _cap(): number {
    return LOW_POWER ? MAX_FLYERS_LOW_POWER : MAX_FLYERS_ALIVE;
  }

  private _spawn(launch: Launch, pick: number): Flyer | null {
    const spinners = this._kit.wall.spinners;
    if (spinners.length === 0) return null;
    const seat = pick % spinners.length;
    const def = spinners[seat]?.def;
    const key = def
      ? (def.pictureKey ?? (def.icon ? SPRITE_KEYS.instrumentIcon(def.icon) : null))
      : null;
    const flyer = new Flyer(
      this._kit.scene,
      launch,
      key,
      this._kit.scene.time.now,
      LOW_POWER,
      seat,
    );
    this._flyers.push(flyer);
    return flyer;
  }

  private _advanceWave(now: number): void {
    const w = this._wave;
    if (!w) return;
    const elapsed = now - w.startedAt;
    // Ghost trails shimmer until their musician is thrown.
    shimmer(w.ghosts, elapsed);
    while (w.spawned < w.launches.length && (w.launches[w.spawned]?.t0 ?? Infinity) <= elapsed) {
      const launch = w.launches[w.spawned] as Launch;
      for (const d of w.ghosts[w.spawned] ?? []) d.destroy();
      w.ghosts[w.spawned] = [];
      this._spawn(launch, w.spawned * 3 + 1);
      w.spawned++;
    }
    if (!w.treatSent && elapsed >= WAVE_LEAD_IN_MS) {
      w.treatSent = true;
      this._kit.visitors.summonKind('treat');
    }
  }

  private _publish(now: number): void {
    this._targets.clear();
    const targets: FlyerTarget[] = [];
    for (const f of this._flyers) {
      if (f.hit || f.done) continue;
      const t = f.target(now);
      this._targets.set(t, f);
      targets.push(t);
    }
    this._kit.flyers.set(targets);
  }

  private _finishWave(): void {
    const w = this._wave;
    if (!w || w.spawned < w.launches.length) return;
    if (this._flyers.some((f) => f.launch.kind === 'lob' || f.launch.kind === 'dud')) return;
    this._wave = null;
    const outcome = waveOutcome(w.notes, w.hit, w.dudHits, this._scaledThird());
    settleWave(this._kit, this._area, outcome.result, this._clip()(outcome.bonus));
  }

  private _drop(f: Flyer): void {
    const at = this._flyers.indexOf(f);
    if (at < 0) return;
    this._flyers.splice(at, 1);
    f.destroy();
  }

  private _onHit(target: FlyerTarget): void {
    const f = this._targets.get(target);
    if (!f || f.hit) return;
    f.hit = true;
    const kit = this._kit;
    const now = kit.scene.time.now;
    const p = f.at(now);
    const third = this._scaledThird();
    const kind = f.launch.kind;
    const w = this._wave;
    payHit({ kit, flyer: f, wave: w, point: p, now, third, clip: this._clip() });
    kit.scene.tweens.add({
      targets: f.view,
      scale: kind === 'dud' ? 0.6 : 1.6,
      alpha: 0,
      duration: 220,
      onComplete: () => this._drop(f),
    });
  }

  /** Takes everything away. */
  destroy(): void {
    for (const f of this._flyers) f.destroy();
    this._flyers.length = 0;
    for (const dots of this._wave?.ghosts ?? []) for (const d of dots) d.destroy();
    this._wave = null;
    this._popups.destroy();
    setLeadGain(1);
    this._kit.flyers.set([]);
  }
}

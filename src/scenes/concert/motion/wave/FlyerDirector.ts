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
import { singleStarted, waveFinished, waveStarted } from '../../../../systems/waveFunnel';
import { addBaked } from '../../../../utils/bake';
import type { ConcertKit } from '../../concertKit.types';
import {
  COMBO_CAP,
  FALLER_PAY_SHARE,
  FLYER_FILL,
  MAX_FLYERS_ALIVE,
  MAX_FLYERS_LOW_POWER,
  WAVE_LEAD_IN_MS,
  WHIZZER_PAY_SHARE,
  type FlyerKind,
} from './flyer.data';
import { bakeFlyerArt, FLYER_KEY } from './flyerArt';
import {
  atPeak,
  buildFaller,
  buildWave,
  buildWhizzer,
  comboAfterDud,
  comboStep,
  dudCost,
  notePay,
  openingFlyers,
  pointAt,
  seeded,
  stepFlyers,
  waveOutcome,
  type FlyerClock,
  type Launch,
} from './flyerRules';
import { Flyer } from './Flyer';
import type { FlyerTarget } from './FlyerPort';
import { bonk, hitBurst, waveEnd } from './waveFx';

const GHOST_DOTS = 5;
const GHOST_DOTS_LOW = 2;
const GHOST_DEPTH = 40;
const PEAK_HALF_MS = 260;
const PEAK_BONUS = 1.5;
const FINISH_COINS = 6;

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
    _kit.flyers.onHit = (t) => this._onHit(t);
    _kit.flyers.finger = () => _kit.input.isTouchAim();
    _kit.scene.events.once('shutdown', () => this.destroy());
  }

  /** True while a wave is on. */
  get waveOut(): boolean {
    return this._wave !== null;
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

  /** One frame. `blocked` says something else owns the stage (an enemy, an offer, a climax, the bus, a guest or a front). */
  update(playMs: number, live: boolean, blocked: boolean): void {
    const now = this._kit.scene.time.now;
    if (live) {
      const next = stepFlyers(
        this._clock,
        {
          playMs,
          blocked,
          waveOut: this._wave !== null,
          singleOut: this._flyers.some((f) => f.launch.kind !== 'lob' && f.launch.kind !== 'dud'),
        },
        this._rand,
      );
      this._clock = next.clock;
      if (next.send === 'wave') this.sendWave();
      else if (next.send === 'single') this.sendSingle(this._rand() < 0.5 ? 'whizzer' : 'faller');
    }
    this._advanceWave(now);
    for (const f of [...this._flyers]) {
      if (f.hit) continue;
      f.update(now);
      if (f.done) this._drop(f);
    }
    this._publish(now);
    this._finishWave(now);
  }

  /** Starts a wave now (the schedule's or the dev tools'); false when one is out. */
  sendWave(): boolean {
    if (this._wave) return false;
    const launches = buildWave(this._placeIndex, this._area, this._beatMs, this._rand);
    const now = this._kit.scene.time.now;
    const dots = LOW_POWER ? GHOST_DOTS_LOW : GHOST_DOTS;
    this._wave = {
      launches,
      startedAt: now,
      ghosts: launches.map((l) => this._ghostsFor(l, dots)),
      notes: launches.filter((l) => l.kind === 'lob').length,
      spawned: 0,
      hit: 0,
      dudHits: 0,
      combo: { count: 0, lastAt: Number.NEGATIVE_INFINITY },
      treatSent: false,
    };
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

  private _cap(): number {
    return LOW_POWER ? MAX_FLYERS_LOW_POWER : MAX_FLYERS_ALIVE;
  }

  private _ghostsFor(l: Launch, dots: number): Phaser.GameObjects.Image[] {
    const out: Phaser.GameObjects.Image[] = [];
    for (let k = 1; k <= dots; k++) {
      const p = pointAt(l, (l.peakMs * k) / dots);
      out.push(
        addBaked(this._kit.scene, FLYER_KEY.dot)
          .setPosition(p.x, p.y)
          .setDepth(GHOST_DEPTH)
          .setAlpha(0.6),
      );
    }
    return out;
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
    const pulse = 0.45 + 0.25 * Math.sin(elapsed / 90);
    w.ghosts.forEach((dots) => dots.forEach((d) => d.setAlpha(pulse)));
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

  private _finishWave(now: number): void {
    const w = this._wave;
    if (!w || w.spawned < w.launches.length) return;
    if (this._flyers.some((f) => f.launch.kind === 'lob' || f.launch.kind === 'dud')) return;
    this._wave = null;
    const outcome = waveOutcome(w.notes, w.hit, w.dudHits, this._third());
    const a = this._area;
    if (outcome.bonus > 0) {
      const spots = Array.from({ length: FINISH_COINS }, (_, k) => ({
        x: a.x + (a.width * (k + 0.5)) / FINISH_COINS,
        y: a.y + a.height / 2,
      }));
      this._kit.pay.payBurst(spots, outcome.bonus);
    }
    if (outcome.result === 'perfect' || outcome.result === 'cleared')
      audioOrchestra.accent('cheer');
    waveEnd(this._kit.scene, a.x + a.width / 2, a.y + a.height * 0.4, outcome.result);
    waveFinished(outcome.result);
    void now;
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
    const third = this._third();
    const kind = f.launch.kind;
    const w = this._wave;
    if (kind === 'dud') {
      const cost = dudCost(third);
      kit.pay.steal(cost, p);
      bonk(kit.scene, p.x, p.y, cost);
      audioOrchestra.accent('goldenMissed');
      if (w) {
        w.dudHits++;
        w.combo = comboAfterDud(w.combo, now);
      }
    } else {
      let pay: number;
      let combo = 0;
      if (kind === 'lob' && w) {
        w.combo = comboStep(w.combo, now);
        w.hit++;
        combo = w.combo.count;
        pay = notePay(combo, third);
        if (atPeak(f.launch, f.age(now), PEAK_HALF_MS)) pay = Math.round(pay * PEAK_BONUS);
      } else {
        pay = Math.round(third * (kind === 'whizzer' ? WHIZZER_PAY_SHARE : FALLER_PAY_SHARE));
      }
      kit.pay.payBurst([p], pay);
      hitBurst(kit.scene, p.x, p.y, pay, Math.min(combo, COMBO_CAP));
      audioOrchestra.onSpinnerHit(f.seat);
      audioOrchestra.coinLanded(now);
      kit.wall.spinners[f.seat]?.hit(FLYER_FILL);
    }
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
    this._kit.flyers.set([]);
  }
}

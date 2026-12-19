/**
 * The Concert's padlocks (reports/Breakthrough strategy.md, B6). At each milestone size the cage's
 * next padlock glows and the instruments still missing are ringed in Mint Green; the first moment
 * the whole band plays at once sets off a 2.5 s Splash Frenzy and a golden comet flies from the
 * band to the padlock, which swells, cracks and bursts into its bonus. The third is the climax
 * (`ConcertClimax`): the cage shatters, the bandleader leaps out and the tour bus comes. Between
 * milestones a full band is only the short Frenzy it always was. Saved the moment it happens.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { WorldDef } from '../../entities/world/world.types';
import { leaderRescued, padlockBroken } from '../../systems/funnel';
import { fetchPictures, prefetchPictures } from '../../utils/artGate';
import { view } from '../../utils/view';
import type { PadlockPicture } from '../show/ShowCage';
import { HIT_STOP_MS, LOCK_BREAK } from '../show/climax/climax.data';
import { ClimaxFx } from '../show/climax/ClimaxFx';
import { particleCount } from '../show/climax/climaxRules';
import { panOf, swellPadlock } from '../show/climax/padlockBreak';
import { placePictures } from '../show/placeArt';
import type { BankStore, ConcertBank } from './ConcertBank';
import { ConcertClimax } from './ConcertClimax';
import { concertLeaderSpotFor } from './concertLeaderSpot';
import { padlockBonus } from './concertEconomy';
import { onFullBand, type ConcertRun } from './concertFrame';
import type { ConcertKit } from './concertKit.types';
import { forgivenFor, nextPlaceId } from './concertRules';
import { breakPadlock, padlocksBroken } from './concertState';
import { busPictures } from './busArt';
import { prefetchBusMap } from './bus/busMapLoad';
import { HintRings } from './HintRings';
import { PREFETCH_FROM_PADLOCKS, WAITING_GLOW_REACH, WAITING_PULSE_MS } from './padlock.data';
import {
  bandCentre,
  forgivenFull,
  fullBandMoment,
  padlockPoint,
  padlockWaiting,
} from './padlockRules';

/** The combo accent's top level, sounded when a padlock breaks. */
const PADLOCK_COMBO_LEVEL = 5;

/** What the padlocks need from the Concert. */
export interface PadlocksDeps {
  readonly scene: Phaser.Scene;
  readonly kit: ConcertKit;
  readonly run: ConcertRun;
  readonly bank: ConcertBank;
  readonly store: BankStore;
  readonly world: WorldDef;
  /** The climax is over (or was skipped): the bus may come. */
  readonly onFreed: () => void;
}

export class ConcertPadlocks {
  private readonly _fx: ClimaxFx;
  private readonly _hints: HintRings;
  private readonly _climax: ConcertClimax;
  private readonly _place: number;
  private _freezeUntil = -Infinity;
  private _busy = false;
  private _nextPulseAt = 0;
  private _prefetched = false;
  /** A padlock bonus the comet has not delivered yet (paid at once if the climax is skipped first). */
  private _owed = 0;
  /** Musicians the next padlock forgives (one until the player has broken a padlock themselves). */
  private _forgive: number;
  /** The band was one short of full last frame (a rising edge sets off the padlock). */
  private _nearly = false;

  constructor(private readonly _d: PadlocksDeps) {
    const { scene, kit, run } = _d;
    this._forgive = forgivenFor(padlocksBroken(_d.store.load()));
    this._fx = new ClimaxFx(scene);
    this._hints = new HintRings(scene);
    this._place = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === _d.world.id),
    );
    this._climax = new ConcertClimax({
      scene,
      kit,
      fx: this._fx,
      freeze: () => this._freeze(),
      breakLock: (pic, then) => this._break(pic, run.padlocks - 1, true, then),
      onDone: () => {
        this._settle();
        _d.onFreed();
      },
    });
    // Padlocks broken on an earlier visit are already off the cage.
    for (let i = 0; i < run.padlocks; i++) kit.leader?.takePadlock(i);
    if (run.padlocks >= PREFETCH_FROM_PADLOCKS) this._prefetch();
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** True during a hit-stop: the scene holds still while the padlock swells. */
  get frozen(): boolean {
    return this._d.scene.time.now < this._freezeUntil;
  }

  /** True from the third padlock's full band until the bus has come (for the dev tools). */
  get inClimax(): boolean {
    return this._climax.playing;
  }

  /** The whole band is playing at once: a padlock breaks if one is due, else the short Frenzy. */
  fullBand(time: number): void {
    const { kit, run, store, world } = this._d;
    if (this._busy || run.leaving) return;
    const seated = kit.wall.spinners.length;
    const full = this._fullCount();
    const moment = fullBandMoment(
      run.totalSeats,
      seated,
      run.padlocks,
      world.id,
      full,
      this._forgiven(),
    );
    if (moment === 'frenzy') {
      // A band already in a Frenzy (a forgiven padlock set it off) is not given a second one.
      if (!kit.frenzy.active) onFullBand(kit, run, time);
      return;
    }
    const n = run.padlocks;
    run.padlocks = n + 1;
    store.save(breakPadlock(store.load(), world.id));
    this._forgive = forgivenFor(padlocksBroken(store.load()));
    padlockBroken(world.id, n + 1);
    if (run.padlocks >= PREFETCH_FROM_PADLOCKS) this._prefetch();
    run.lastFrenzyAt = time;
    kit.frenzy.start();
    this._busy = true;
    const pic = kit.leader?.takePadlock(n) ?? null;
    if (moment === 'climax') {
      leaderRescued();
      this._climax.start(pic, time);
      return;
    }
    this._break(pic, n, false, () => {
      this._busy = false;
    });
  }

  destroy(): void {
    this._d.scene.events.off(Phaser.Scenes.Events.UPDATE, this._update, this);
    this._climax.destroy();
    this._hints.destroy();
    this._fx.destroy();
  }

  /** Musicians the next padlock forgives now: the newcomer's one, or what the wait and the early places add (mercy/). */
  private _forgiven(): number {
    return Math.max(this._forgive, this._d.run.mercyForgive);
  }

  /** Musicians at full speed now. */
  private _fullCount(): number {
    const spinners = this._d.kit.wall.spinners;
    // The Garden's third padlock counts a band that has played steadily for a few seconds as full (mercy/).
    if (this._d.run.mercyPlayingOk) return spinners.length;
    return spinners.filter((s) => s.playingState === SpinnerState.FULL).length;
  }

  /** A newcomer's padlock is set off when the band is one short of whole and the padlock is due (a rising edge). */
  private _checkForgiven(time: number): void {
    const { kit, run, world } = this._d;
    const seated = kit.wall.spinners.length;
    const waiting = padlockWaiting(run.totalSeats, seated, run.padlocks, world.id);
    // Not during the first launch's promise flash (the run has not started): it is a preview, not play.
    const nearly =
      waiting && run.started && !this._busy && !run.leaving && !kit.frenzy.active
        ? forgivenFull(seated, this._fullCount(), this._forgiven())
        : false;
    const rose = nearly && !this._nearly;
    this._nearly = nearly;
    // A forced (stalled) break is retried every frame, not only on the rising edge, so a busy moment cannot swallow it.
    if (rose || (nearly && run.mercyPlayingOk)) this.fullBand(time);
  }

  /** Every frame, even while the Concert itself holds still or is leaving, so the effects play out. */
  private _update(time: number, delta: number): void {
    if (this.frozen) return;
    this._fx.update(delta);
    this._climax.update(time, delta);
    const { kit, run } = this._d;
    this._checkForgiven(time);
    if (this._busy || run.leaving || kit.frenzy.active || time < this._nextPulseAt) return;
    if (!padlockWaiting(run.totalSeats, kit.wall.spinners.length, run.padlocks, this._d.world.id))
      return;
    this._nextPulseAt = time + WAITING_PULSE_MS;
    this._hints.pulse(kit.wall.spinners);
    if (!kit.leader?.caged) return;
    const at = padlockPoint(concertLeaderSpotFor(this._d.world.id), run.padlocks);
    this._fx.glowAt(at.x, at.y, WAITING_GLOW_REACH);
  }

  private _freeze(): void {
    this._freezeUntil = this._d.scene.time.now + HIT_STOP_MS;
  }

  /** The comet flies from the band to padlock `n`, which swells, cracks and bursts into its bonus; `then` follows. */
  private _break(pic: PadlockPicture | null, n: number, big: boolean, then: () => void): void {
    const { kit } = this._d;
    const band = kit.wall.spinners;
    const from = bandCentre(band, { x: view.centreX, y: view.centreY });
    this._owed = padlockBonus(this._place, n);
    if (!pic) {
      // No cage on screen (its picture never loaded): the bonus is paid from the band itself.
      kit.pay.payBurst([from], this._settled());
      then();
      return;
    }
    this._fx.comet(from, pic, big, () => {
      this._freeze();
      swellPadlock(this._d.scene, this._fx, pic, big, () => {
        this._burst(pic, big);
        then();
      });
    });
  }

  /** The padlock bursts into shards, a ring and its bonus, and the cage and its leader react. */
  private _burst(pic: PadlockPicture, big: boolean): void {
    const { kit } = this._d;
    const fx = this._fx;
    const speed = LOCK_BREAK.shardSpeed * (big ? 1.3 : 1);
    fx.shardsAt(pic.x, pic.y, big ? LOCK_BREAK.bigShards : LOCK_BREAK.shards, speed);
    fx.ringAt(pic.x, pic.y, big ? LOCK_BREAK.bigRingReach : LOCK_BREAK.ringReach);
    const coins = particleCount(LOCK_BREAK.coinsFlown, fx.lowPower);
    const around = Array.from({ length: coins }, (_, i) => ({
      x: pic.x + Math.cos((i / coins) * Math.PI * 2) * pic.width * 0.4,
      y: pic.y + Math.sin((i / coins) * Math.PI * 2) * pic.height * 0.4,
    }));
    kit.pay.payBurst(around, this._settled());
    waterSound.impact('metal', panOf(pic.x), 0.95);
    audioOrchestra.accent('cheer');
    audioOrchestra.accent('combo', PADLOCK_COMBO_LEVEL);
    kit.leader?.lockBroken(() => undefined);
    const leader = kit.leader?.spot;
    if (leader) kit.fx.burstAt(leader.x, leader.footY - leader.height / 2, leader.height * 0.35);
  }

  /** The bonus still owed, taken (0 once it has been paid). */
  private _settled(): number {
    const owed = this._owed;
    this._owed = 0;
    return owed;
  }

  /** The climax was skipped before the comet landed: the bonus is paid without it. */
  private _settle(): void {
    const owed = this._settled();
    if (owed > 0) this._d.kit.pay.addCoins(owed);
  }

  /** The next place's pictures are fetched in the background from the first padlock on, so the bus never waits. */
  private _prefetch(): void {
    if (this._prefetched) return;
    this._prefetched = true;
    // Asked for once and never again: the painted bus may not exist yet.
    fetchPictures(this._d.scene, busPictures());
    prefetchBusMap(this._d.scene, this._d.world.id);
    const next = nextPlaceId(this._d.world.id);
    if (next === null) return;
    prefetchPictures(
      this._d.scene,
      placePictures(next, { portrait: view.portrait, restored: false, freed: false }),
    );
  }
}

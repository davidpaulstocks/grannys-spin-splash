/**
 * The Concert's slow-moving extras, kept out of the scene: the continuous events (treats, thieves,
 * Dry-lings, Sir Blowdry), passive income from restored places, and the funnel's start, purchase
 * and minute markers. The scene calls `update` each frame and `bought` after a purchase.
 */

import { audioBus } from '../../audio/AudioBus';
import {
  busCompleted,
  concertBought,
  concertStarted,
  minuteReached,
  soundMeasured,
} from '../../systems/funnel';
import { sessionClock } from '../../systems/sessionClock';
import type { GunDef } from '../../entities/gun/gun.types';
import type { SaveData } from '../../types/save';
import type { ConcertBank } from './ConcertBank';
import { ConcertAds } from './ConcertAds';
import { ConcertEventDriver } from './ConcertEventDriver';
import { EnemyDirector, type EnemyReport } from './enemy/EnemyDirector';
import type { EnemyEvent } from './enemy/enemySchedule';
import { WeatherFront } from './events/WeatherFront';
import { GuestDirector } from './guests/GuestDirector';
import { ConcertMotion } from './motion/ConcertMotion';
import { FlyerDirector } from './motion/wave/FlyerDirector';
import { CONCERT_ECONOMY } from './concertEconomy';
import { padlockWaiting } from './padlockRules';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { visitorScale } from '../show/showRules';
import { VariantLayer } from './variants/VariantLayer';
import type { WeatherKind } from './events/weather.data';
import type { ConcertKit } from './concertKit.types';
import type { ConcertRun } from './concertFrame';
import { PassiveIncome, passiveLabel, passiveRate } from './passiveIncome';
import { ChairGuide } from './teach/ChairGuide';
import { IdlePing } from './teach/IdlePing';
import { MouseCoach } from './teach/MouseCoach';
import { takeSizeRestart } from '../../utils/concertResize';
import { SoundProbe } from './surprise/soundProbe';
import { SurpriseLadder } from './surprise/SurpriseLadder';
import { ConcertVerb } from './verb/ConcertVerb';
import { ConcertMercy } from './mercy/ConcertMercy';
import { freshLaunch } from './resume/concertResume';
import { ConcertTouch } from './touch/ConcertTouch';
import { Autopilot } from './autopilot/Autopilot';
import { Momentum } from './momentum/Momentum';
import { freedCount, isComplete } from './concertState';

/** Purchases made this session, by kind (the funnel names the first three). */
const boughtThisSession = { seat: 0, blaster: 0 };
/** Whether sound is on is asked once a session. */
const soundProbe = new SoundProbe();

export class ConcertExtras {
  private readonly _events: ConcertEventDriver;
  private readonly _passive: PassiveIncome;
  private readonly _ads: ConcertAds;
  private readonly _weather: WeatherFront;
  private readonly _variants: VariantLayer;
  private readonly _ladder: SurpriseLadder;
  private readonly _guests: GuestDirector;
  private readonly _enemies: EnemyDirector;
  private readonly _motion: ConcertMotion;
  private readonly _flyers: FlyerDirector;
  private readonly _chairGuide: ChairGuide;
  private readonly _mouseCoach: MouseCoach;
  private readonly _idlePing: IdlePing;
  private readonly _verb: ConcertVerb;
  private readonly _touch: ConcertTouch;
  private readonly _mercy: ConcertMercy;
  private readonly _autopilot: Autopilot;
  private readonly _momentum: Momentum;
  /** True while the padlocks' climax (or its freeze) owns the stage; set by the scene. */
  busy: () => boolean = () => false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
    private readonly _bank: ConcertBank,
    save: SaveData,
    gun: GunDef,
  ) {
    this._verb = new ConcertVerb(_kit, _run, gun, freshLaunch(save));
    this._touch = new ConcertTouch(_kit, gun.particleColour);
    this._events = new ConcertEventDriver(_kit, _run.placeId);
    this._weather = new WeatherFront(_kit, _run.placeId);
    this._variants = new VariantLayer(_kit, _run.placeId, () => this._weather.running);
    this._guests = new GuestDirector(_kit, _run.placeId, this._weather.conductor, _run.bpm);
    this._enemies = new EnemyDirector(
      _kit,
      _run.placeId,
      () =>
        this._weather.running !== null ||
        this._guests.liveId !== null ||
        this._ads.offerOut ||
        this._flyers.anyOut,
    );
    this._motion = new ConcertMotion(_kit, _run.placeId, _run.totalSeats);
    this._flyers = new FlyerDirector(
      _kit,
      Math.max(
        0,
        MAP_PLACES.findIndex((p) => p.id === _run.placeId),
      ),
      _run.bpm,
      () => visitorScale(_run.totalSeats, _kit.pay.coinBoost),
      {
        seats: () => _kit.wall.spinners.length,
        gap: () =>
          _kit.wall.spinners.length < _run.totalSeats
            ? CONCERT_ECONOMY.seatPrice(_run.placeId, _kit.wall.spinners.length + 1) -
              this._bank.coins
            : null,
      },
    );
    this._passive = new PassiveIncome(passiveRate(save, _run.placeId));
    this._ads = new ConcertAds(_kit, _run, _bank);
    this._ladder = new SurpriseLadder({
      kit: _kit,
      run: _run,
      bank: _bank,
      variants: this._variants,
      ads: this._ads,
      weather: (kind) => this._weather.force(kind),
      weatherRunning: () => this._weather.running !== null,
      enemyOut: () => this._enemies.out || this._flyers.anyOut,
    });
    // A restart for a change of screen size is the same visit: the funnel counts it once.
    if (!takeSizeRestart()) concertStarted(_run.placeId);
    this._mercy = new ConcertMercy(_kit, _run, _bank);
    this._chairGuide = new ChairGuide(
      _kit,
      this._touch,
      () => this._mercy.nudgedForMs,
      () => padlockWaiting(_run.totalSeats, _kit.wall.spinners.length, _run.padlocks, _run.placeId),
      () =>
        _kit.wall.spinners.length < _run.totalSeats &&
        this._bank.coins >= CONCERT_ECONOMY.seatPrice(_run.placeId, _kit.wall.spinners.length + 1),
      () => _run.mercyForgive,
    );
    this._idlePing = new IdlePing(_kit, this._chairGuide.objective);
    const completedPlaces = freedCount(save);
    this._momentum = new Momentum(_kit, _run, _bank, completedPlaces);
    this._autopilot = new Autopilot(_kit, {
      finale: _run.placeId === 'finale',
      complete: isComplete(save, _run.placeId),
      completedPlaces,
      placeIndex: Math.max(
        0,
        MAP_PLACES.findIndex((p) => p.id === _run.placeId),
      ),
      busy: () => this.busy() || _run.leaving || this._ads.offerOut,
      menace: () => this._menaceOut() || this._guests.liveId !== null,
      coaching: () => this._touch.demoing,
    });
    this._mouseCoach = new MouseCoach(
      _kit,
      freshLaunch(save),
      this._chairGuide.objective,
      this._idlePing,
      () => this._autopilot.active,
    );
  }

  /** The "+N/s" the HUD shows under the bank (empty until a place is restored). */
  get passiveLabel(): string {
    return passiveLabel(this._passive.rate);
  }

  /** Coins a second the restored places pay. */
  get passiveRate(): number {
    return this._passive.rate;
  }

  /** The rewarded placements (dev tools). */
  get ads(): ConcertAds {
    return this._ads;
  }

  /** What has come so far, for the dev tools. */
  get eventLog(): readonly string[] {
    return this._events.log;
  }

  /** One frame while the scene runs. */
  update(delta: number): void {
    const run = this._run;
    // A new player's first minutes belong to the surprise ladder: the random events wait.
    const ladder = this._ladder.active;
    const thrown = this._flyers.anyOut;
    this._events.hold = ladder || thrown;
    this._weather.holdNatural = ladder || thrown;
    this._ladder.update();
    this._chairGuide.update(this._kit.scene.time.now, this._weather.playMs);
    this._idlePing.update(this._kit.scene.time.now, this.busy() || this._autopilot.active);
    this._mouseCoach.update(this._kit.scene.time.now);
    this._touch.update(this._kit.scene.time.now, delta);
    this._autopilot.update(this._kit.scene.time.now, delta);
    this._momentum.update(this._kit.scene.time.now);
    this._mercy.update(delta);
    this._verb.update(delta, run.started ? this._kit.scene.time.now : 0);
    this._events.update(delta, run.started);
    this._enemies.update(delta, run.started && run.live);
    this._weather.update(delta, run.started);
    this._variants.update();
    this._motion.update(delta);
    this._flyers.update(
      this._weather.playMs,
      run.started && run.live,
      run.leaving ||
        this.busy() ||
        this._weather.running !== null ||
        this._guests.liveId !== null ||
        this._ads.offerOut ||
        this._enemies.out,
      ladder,
    );
    this._guests.update(
      delta,
      this._weather.playMs,
      run.started && run.live && !ladder,
      this._menaceOut(),
    );
    const coins = this._passive.tick(run.started ? delta : 0);
    if (coins > 0) this._bank.give(coins);
    this._ads.update(delta);
    for (const minute of sessionClock.advance(delta, run.live)) minuteReached(minute);
    const sound = soundProbe.check(
      sessionClock.liveMs,
      () => audioBus.ready && audioBus.context?.state === 'running',
    );
    if (sound !== null) soundMeasured(sound);
  }

  /** Dev tools: a guest star arrives now. */
  forceGuest(id?: string): boolean {
    return this._guests.force(id);
  }

  /** The guest on stage, if any (dev tools). */
  get guestId(): string | null {
    return this._guests.liveId;
  }

  private _menaceOut(): boolean {
    return this._enemies.out || this._flyers.anyOut;
  }

  /** The autopilot and the momentum pieces (dev tools). */
  get autopilot(): Autopilot {
    return this._autopilot;
  }

  get momentum(): Momentum {
    return this._momentum;
  }

  /** The wall's fairground motion (dev tools). */
  get motion(): ConcertMotion {
    return this._motion;
  }

  /** The thrown musicians: waves, whizzers and fallers (dev tools). */
  get flyers(): FlyerDirector {
    return this._flyers;
  }

  /** The musician variants (dev tools). */
  get variants(): VariantLayer {
    return this._variants;
  }

  /** Dev tools: an enemy (splat, bloomers, thief, blocker) arrives now. */
  forceEnemy(kind: EnemyEvent): boolean {
    return this._enemies.force(kind);
  }

  /** The drawn enemy on the wall now (dev tools). */
  get enemyReport(): EnemyReport | null {
    return this._enemies.report;
  }

  /** Dev tools: a weather front starts at once. */
  forceWeather(kind: WeatherKind): boolean {
    return this._weather.force(kind);
  }

  /** A purchase of `kind` went through. */
  bought(kind: 'seat' | 'blaster'): void {
    boughtThisSession[kind]++;
    this._mercy.purchased();
    if (kind === 'seat') this._variants.seatBought();
    concertBought(kind, boughtThisSession[kind]);
  }

  /** The tour bus has left this place for the next. */
  busLeft(): void {
    busCompleted(this._run.placeId);
  }
}

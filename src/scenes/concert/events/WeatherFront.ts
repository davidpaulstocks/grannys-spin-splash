/**
 * Weather fronts on the Concert's screen: it asks the event conductor when one is due, draws it
 * from pictures baked once (`weatherArt.ts`) and applies its scales to the band. Rain: slanted
 * streaks, a dark sky across the top, colour opening across the backdrop, water fills 1.5x.
 * Rainbow: an arc over the stage. Heatwave: an orange glow at the edges, one Dry-ling, instruments
 * wind down 1.4x. Golden hour: a warm wash, coins 2x.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import type { Accent } from '../../../audio/orchestra/setPieces';
import { LOW_POWER } from '../../../config';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { showBanner } from '../../../ui/Banner';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import { calmStreaks } from '../calm/calmRules';
import { EventConductor } from './eventConductor';
import {
  bakeWeatherArt,
  HEAT_KEY,
  RAINBOW_KEY,
  removeWeatherArt,
  SKY_KEY,
  STREAK_KEY,
  WASH_KEY,
} from './weatherArt';
import {
  BANNER_FADE_MS,
  BANNER_MS,
  BANNER_Y_SHARE,
  DEPTH_FRONT,
  DEPTH_SKY,
  FRONT_BANNER,
  GOLD_ALPHA,
  GOLD_TINT,
  HEAT_ALPHA,
  RAINBOW_ALPHA,
  RAINBOW_CENTRE_Y_SHARE,
  RAINBOW_WIDTH_SHARE,
  RAIN_BLOOM_OPEN,
  RAIN_LEAN,
  SKY_ALPHA,
  SKY_HEIGHT_SHARE,
  SKY_TINT,
} from './weatherFront.data';
import {
  frontEnvelope,
  scalesFor,
  stepStreak,
  streakCount,
  streakSpeed,
} from './weatherFrontRules';
import { COLOUR } from '../../../utils/colour';
import { FRONT_LENGTH_MS, type WeatherKind } from './weather.data';

/** The musical answer each front's start gets. */
const FRONT_ACCENT: Readonly<Record<WeatherKind, Accent>> = {
  rain: 'refill',
  rainbow: 'cheer',
  heatwave: 'goldenMissed',
  goldenHour: 'golden',
};

interface Streak {
  readonly image: Phaser.GameObjects.Image;
  speed: number;
}

export class WeatherFront {
  private readonly _conductor: EventConductor;
  private readonly _rng = Math.random;
  private _playMs = 0;
  /** While true no front is scheduled (the surprise ladder owns the first minutes); a forced one still runs. */
  holdNatural = false;
  private _kind: WeatherKind | null = null;
  private _elapsed = 0;
  private _length = 0;
  private readonly _placeIndex: number;
  private _streaks: Streak[] = [];
  private _sky: Phaser.GameObjects.Image | null = null;
  private _wash: Phaser.GameObjects.Image | null = null;
  private _rainbow: Phaser.GameObjects.Image | null = null;
  private _heat: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly _kit: ConcertKit,
    placeId: string,
  ) {
    this._placeIndex = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === placeId),
    );
    this._conductor = new EventConductor(this._rng);
    _kit.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._destroy());
  }

  /** The scheduler, so the other big events (the gramophone, guest stars) keep to one at a time. */
  get conductor(): EventConductor {
    return this._conductor;
  }

  /** Seconds of play so far, in ms: the clock every big event is scheduled on. */
  get playMs(): number {
    return this._playMs;
  }

  /** The front now on, or null. */
  get running(): WeatherKind | null {
    return this._kind;
  }

  /** One frame; `live` is true once the player has begun, so waiting at the start costs nothing. */
  update(delta: number, live: boolean): void {
    if (live) this._playMs += delta;
    if (!this._kind) {
      if (!live || this.holdNatural) return;
      const kit = this._kit;
      const start = this._conductor.update(this._playMs, {
        placeIndex: this._placeIndex,
        playMs: this._playMs,
        menaceOut:
          kit.drylings.out || kit.visitors.hasLive('sitter') || kit.visitors.hasLive('blocker'),
      });
      if (start && start.kind !== 'gramophone' && start.kind !== 'guestStar')
        this._begin(start.kind, start.lengthMs);
      return;
    }
    this._elapsed += delta;
    if (this._elapsed >= this._length) {
      this._finish();
      return;
    }
    this._draw(frontEnvelope(this._elapsed, this._length), delta);
  }

  /** Dev tools: starts `kind` now, whatever the schedule says (a front already on is left alone). */
  force(kind: WeatherKind): boolean {
    if (this._kind) return false;
    this._conductor.end();
    this._conductor.register(this._playMs, { kind, menaceOut: false }, FRONT_LENGTH_MS[kind]);
    this._begin(kind, FRONT_LENGTH_MS[kind]);
    return true;
  }

  private _begin(kind: WeatherKind, lengthMs: number): void {
    const scene = this._kit.scene;
    bakeWeatherArt(scene);
    this._kind = kind;
    this._elapsed = 0;
    this._length = lengthMs;
    this._kit.pay.coinScale = scalesFor(kind).coin;
    this._build(kind);
    audioOrchestra.accent(FRONT_ACCENT[kind]);
    const { text, colour } = FRONT_BANNER[kind];
    const banner = showBanner(
      scene,
      view.centreX,
      view.top + view.height * BANNER_Y_SHARE,
      text,
      colour,
    );
    banner.setDepth(DEPTH_FRONT + 10);
    scene.tweens.add({
      targets: banner,
      alpha: 0,
      delay: BANNER_MS,
      duration: BANNER_FADE_MS,
      onComplete: () => banner.destroy(),
    });
    if (kind === 'heatwave' && !this._kit.drylings.out) this._kit.drylings.summon('small');
  }

  private _apply(
    spinner: { weatherFill: number; weatherWind: number },
    fill: number,
    wind: number,
  ): void {
    spinner.weatherFill = fill;
    spinner.weatherWind = wind;
  }

  private _build(kind: WeatherKind): void {
    const scene = this._kit.scene;
    const full = (key: string, depth: number, tint: number): Phaser.GameObjects.Image =>
      scene.add
        .image(view.centreX, view.centreY, key)
        .setDisplaySize(view.width, view.height)
        .setTint(tint)
        .setDepth(depth)
        .setAlpha(0);
    if (kind === 'rain') {
      this._sky = full(SKY_KEY, DEPTH_SKY, SKY_TINT);
      this._sky
        .setDisplaySize(view.width, view.height * SKY_HEIGHT_SHARE)
        .setPosition(view.centreX, view.top + (view.height * SKY_HEIGHT_SHARE) / 2);
      this._streaks = this._makeStreaks();
    } else if (kind === 'rainbow') {
      const width = view.width * RAINBOW_WIDTH_SHARE;
      this._rainbow = scene.add
        .image(view.centreX, view.top + view.height * RAINBOW_CENTRE_Y_SHARE, RAINBOW_KEY)
        .setDisplaySize(width, width * 0.55)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH_SKY + 1)
        .setAlpha(0);
    } else if (kind === 'heatwave') {
      this._heat = full(HEAT_KEY, DEPTH_FRONT, COLOUR.heatOrange);
    } else {
      this._wash = full(WASH_KEY, DEPTH_FRONT, GOLD_TINT);
    }
  }

  private _makeStreaks(): Streak[] {
    const scene = this._kit.scene;
    const count = calmStreaks(streakCount(LOW_POWER), this._placeIndex);
    const out: Streak[] = [];
    for (let i = 0; i < count; i++) {
      const image = scene.add
        .image(
          view.left + this._rng() * view.width,
          view.top + this._rng() * view.height,
          STREAK_KEY,
        )
        .setDepth(DEPTH_FRONT)
        .setTint(COLOUR.cloud)
        .setAlpha(0);
      out.push({ image, speed: streakSpeed(this._rng()) });
    }
    return out;
  }

  private _draw(strength: number, delta: number): void {
    const scales = scalesFor(this._kind);
    for (const s of this._kit.wall.spinners) this._apply(s, scales.fill, scales.wind);
    const bloom = this._kit.bloom;
    if (this._kind === 'rain') {
      if (bloom) bloom.openUp = RAIN_BLOOM_OPEN * strength;
      this._sky?.setAlpha(SKY_ALPHA * strength);
      const bottom = view.top + view.height;
      for (const s of this._streaks) {
        const y = stepStreak(s.image.y, s.speed, delta, view.top - 24, bottom + 24);
        s.image.setPosition(s.image.x + RAIN_LEAN * (y - s.image.y), y).setAlpha(0.7 * strength);
        if (s.image.x > view.left + view.width + 8) s.image.x = view.left - 8;
      }
    } else if (this._kind === 'rainbow') this._rainbow?.setAlpha(RAINBOW_ALPHA * strength);
    else if (this._kind === 'heatwave') this._heat?.setAlpha(HEAT_ALPHA * strength);
    else this._wash?.setAlpha(GOLD_ALPHA * strength);
  }

  private _finish(): void {
    for (const s of this._kit.wall.spinners) this._apply(s, 1, 1);
    this._kit.pay.coinScale = 1;
    if (this._kit.bloom) this._kit.bloom.openUp = 0;
    this._clear();
    this._conductor.end();
    this._kind = null;
  }

  private _clear(): void {
    for (const s of this._streaks) s.image.destroy();
    this._streaks = [];
    for (const image of [this._sky, this._wash, this._rainbow, this._heat]) image?.destroy();
    this._sky = this._wash = this._rainbow = this._heat = null;
  }

  private _destroy(): void {
    this._clear();
    removeWeatherArt(this._kit.scene);
  }
}

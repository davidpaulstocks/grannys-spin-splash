/**
 * What the dev tools (`window.__concertDebug`, installed by src/dev/concertDebug.ts) may do to a
 * running Concert, kept out of the scene itself.
 */

import { WATER_PARTICLE_SPEED } from '../../config';
import { flightSeconds } from '../../entities/waterParticle/flightRules';
import { shotFlight } from '../../entities/waterParticle/WaterParticle';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { ConcertBank } from './ConcertBank';
import type { ConcertKit } from './concertKit.types';
import type { BuyBar } from './BuyBar';
import type { ConcertExtras } from './ConcertExtras';
import type { EnemyReport } from './enemy/EnemyDirector';
import type { EnemyEvent } from './enemy/enemySchedule';
import type { ConcertRun } from './concertFrame';
import type { SeatMotion } from './motion/motion.types';
import type { WeatherKind } from './events/weather.data';
import type { VariantKind } from './variants/variant.data';

/** What can be bought. The buy bar buys all three. */
export type ConcertBuyKind = 'seat' | 'blaster';

/** What `state()` reports. */
export interface ConcertDebugState {
  readonly place: string;
  /** Musicians on stage and the seats the place has in all. */
  readonly seats: number;
  readonly totalSeats: number;
  readonly padlocks: number;
  /** Coins in the bank (saved and not yet saved), and earned this visit. */
  readonly bank: number;
  readonly earned: number;
  /** The first input has happened; Poki has been told gameplay is live. */
  readonly started: boolean;
  readonly live: boolean;
  readonly frenzy: boolean;
  /** The groove multiplier, 1 to 5. */
  readonly groove: number;
  /** Each musician on stage: where it is, how visible and its charge (0 to 1). */
  readonly musicians: readonly {
    readonly seat: number;
    readonly variant: string | null;
    readonly x: number;
    readonly y: number;
    readonly alpha: number;
    readonly charge: number;
  }[];
  /** Water particles in flight. */
  readonly water: number;
  /** The restored places' income, "+N/s" (empty when none), and the helpers on stage. */
  readonly passive: string;
  readonly helpers: number;
  /** Visitors and Dry-lings on stage, and what the schedule has sent so far. */
  readonly visitors: readonly string[];
  readonly drylings: readonly string[];
  /** The splat or bloomers on the wall, if any. */
  readonly enemy: EnemyReport | null;
  readonly events: readonly string[];
  /** The autopilot is playing the blaster, and how many times control was handed back. */
  readonly autopilot: { readonly active: boolean; readonly handBacks: number };
  /** The last padlock's glow is showing, and first-Frenzy gifts paid. */
  readonly momentum: { readonly glow: boolean; readonly gifts: number };
  /** The guest star on stage, or null. */
  readonly guest: string | null;
  /** The water's depth profile on this screen: the far row's distance, and flight times with and without it. */
  readonly flight: {
    readonly farPx: number;
    readonly halfPx: number;
    readonly farSeconds: number;
    readonly halfSeconds: number;
    readonly naturalFarSeconds: number;
    readonly naturalHalfSeconds: number;
  } | null;
}

/** The console's hands on the Concert. */
export interface ConcertDebugHooks {
  state(): ConcertDebugState;
  /** Coins straight into the bank. */
  give(coins: number): void;
  /** Buys from the bank as the buy bar would; true when bought. */
  buy(kind: ConcertBuyKind): boolean;
  /** Every musician on stage to full speed. */
  fullBand(): void;
  /** Sends an event at once (a treat, a thief, a small Dry-ling or Sir Blowdry). */
  send(kind: 'treat' | 'thief' | 'small' | 'boss'): void;
  /** Sends a wall enemy at once (a dirt splat, bloomers, thief or blocker); false when one is out. */
  enemy(kind: EnemyEvent): boolean;
  /** Soaks the Dry-lings on stage away. */
  soak(): void;
  /** Starts a weather front at once (rain, rainbow, heatwave, goldenHour); false if one is on. */
  weather(kind: WeatherKind): boolean;
  /** Gives musician `seat` (0 first) a variant now; true when it changed. */
  variant(seat: number, kind: VariantKind): boolean;
  /** Shows a rewarded offer at once: the golden gramophone, or the "next one now" chip. */
  offer(kind: 'gramophone' | 'item'): void;
  /** Owns water paint `id` and uses it (the paint prize's effect); false for an unknown id. */
  paint(id: string): boolean;
  /** Sends a wave of thrown musicians now, or a single 'whizzer' or 'faller'; false when one is out. */
  wave(kind?: 'wave' | 'whizzer' | 'faller'): boolean;
  /** Gives musician `seat` (0 first) the motion `kind` now, whatever the plan says (a rail is found for it); returns the plan entry's kind, or null. */
  motion(seat: number, kind: SeatMotion['kind']): string | null;
  /** What a wave and the flyers are doing now. */
  flyers(): ReturnType<() => ConcertExtras['flyers']['report']>;
  /** A guest star arrives now (`id` of one of the twelve, else the first); false while one is out. */
  guest(id?: string): boolean;
}

/** The depth profile in force, with each row's flight time and what it would be at the natural speed. */
function flightReport(): ConcertDebugState['flight'] {
  const p = shotFlight();
  if (!p) return null;
  const r = (n: number): number => Math.round(n * 1000) / 1000;
  const half = p.farPx / 2;
  const seconds = (d: number): number => r(flightSeconds(p, d, d / WATER_PARTICLE_SPEED));
  return {
    farPx: Math.round(p.farPx),
    halfPx: Math.round(half),
    farSeconds: seconds(p.farPx),
    halfSeconds: seconds(half),
    naturalFarSeconds: r(p.farPx / WATER_PARTICLE_SPEED),
    naturalHalfSeconds: r(half / WATER_PARTICLE_SPEED),
  };
}

/** Builds the hooks over the Concert's kit; `buy` is the scene's own purchase. */
export function makeConcertDebugHooks(
  kit: ConcertKit,
  run: ConcertRun,
  bank: ConcertBank,
  buy: (kind: ConcertBuyKind) => boolean,
  extras: ConcertExtras,
  bar: BuyBar,
  paint: (id: string) => boolean = () => false,
): ConcertDebugHooks {
  return {
    state: () => ({
      place: run.placeId,
      seats: kit.wall.spinners.length,
      totalSeats: run.totalSeats,
      padlocks: run.padlocks,
      bank: bank.coins,
      earned: kit.pay.coins,
      started: run.started,
      live: run.live,
      frenzy: kit.frenzy.active,
      groove: kit.pay.groove.level,
      musicians: kit.wall.spinners.map((s, seat) => ({
        seat,
        variant: extras.variants.variants[seat] ?? null,
        x: Math.round(s.x),
        y: Math.round(s.y),
        alpha: s.alpha,
        charge: s.playingSpeed / MAX_SPINNER_SPEED,
      })),
      water: kit.pool.countActive(true),
      passive: extras.passiveLabel,
      helpers: kit.helpers.count,
      visitors: kit.visitors.liveIds,
      drylings: kit.drylings.live.map((d) => d.kind),
      enemy: extras.enemyReport,
      events: extras.eventLog,
      guest: extras.guestId,
      momentum: extras.momentum.report,
      autopilot: { active: extras.autopilot.active, handBacks: extras.autopilot.handBacks },
      flight: flightReport(),
    }),
    give: (coins) => bank.give(coins),
    buy,
    fullBand: () => {
      for (const spinner of kit.wall.spinners) spinner.maxOut();
    },
    send: (kind) => {
      if (kind === 'treat') kit.visitors.summonKind('treat');
      else if (kind === 'thief') kit.visitors.summonKind('sitter');
      else kit.drylings.summon(kind);
    },
    enemy: (kind) => extras.forceEnemy(kind),
    soak: () => kit.drylings.soak(),
    weather: (kind) => extras.forceWeather(kind),
    variant: (seat, kind) => extras.variants.give(seat, kind),
    guest: (id) => extras.forceGuest(id),
    wave: (kind = 'wave') =>
      kind === 'wave' ? extras.flyers.sendWave() : extras.flyers.sendSingle(kind),
    motion: (seat, kind) => extras.motion.force(seat, kind),
    flyers: () => extras.flyers.report,
    offer: (kind) => (kind === 'gramophone' ? extras.ads.summon() : bar.forceChip()),
    paint,
  };
}

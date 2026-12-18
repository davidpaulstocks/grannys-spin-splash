/**
 * Dev-only handle on the Concert, from the browser console (`window.__concertDebug`), so a place
 * can be driven and inspected without a person at the controls. Loaded only when `import.meta.env.DEV`.
 *
 *   __concertDebug.state()       // place, seats, padlocks, bank, each musician's place and charge
 *   __concertDebug.give(500)     // coins straight into the bank
 *   __concertDebug.buy('seat')   // buys 'seat' or 'blaster' from the bank, as the buy bar does
 *   __concertDebug.fullBand()    // every musician on stage to full speed
 *   __concertDebug.send('thief') // also 'treat', 'small', 'boss'; soak() clears Dry-lings
 *   __concertDebug.weather('rain') // also 'rainbow', 'heatwave', 'goldenHour'
 *   __concertDebug.offer('gramophone') // also 'item': shows a rewarded offer at once
 *   __concertDebug.paint('galaxy') // owns and uses a water paint
 *   __concertDebug.guest('yeti') // a guest star arrives now (water or three taps to book)
 *   __concertDebug.prize('granny', 2) // plays the Gold Record reveal (also 'blaster', 'paint', 'golden', 'coins'; rarity 0 to 3)
 *   __concertDebug.wave()        // a wave of thrown musicians now (also 'whizzer', 'faller')
 *   __concertDebug.motion(2, 'toss') // seat 2 moves like that now (also 'pendulum', 'ricochet', 'zigzag', 'sway', 'bob', 'orbit')
 *   __concertDebug.step(3000)    // advances the game 3 s by hand, drawing every frame
 */

import type Phaser from 'phaser';

import type { ConcertScene } from '../scenes/ConcertScene';
import type { ConcertBuyKind, ConcertDebugState } from '../scenes/concert/concertDebugHooks';
import type { SeatMotion } from '../scenes/concert/motion/motion.types';
import type { WeatherKind } from '../scenes/concert/events/weather.data';
import type { VariantKind } from '../scenes/concert/variants/variant.data';
import { CONCERT_SCENE } from '../scenes/concert/concertRouting';
import type { PrizeKind } from '../scenes/concert/prizePath.data';
import { playPrizeDemo } from './prizeDebug';
import { stepGame } from './stepper';

/** What the console gets. */
export interface ConcertDebug {
  /** The running Concert, or null when none is. */
  scene(): ConcertScene | null;
  state(): ConcertDebugState | null;
  give(coins: number): void;
  buy(kind: ConcertBuyKind): boolean;
  fullBand(): void;
  /** Sends a treat, thief, small Dry-ling or Sir Blowdry at once. */
  send(kind: 'treat' | 'thief' | 'small' | 'boss'): void;
  /** Sends a wall enemy at once: 'splat', 'bloomers', 'thief' or 'blocker'. */
  enemy(kind: 'splat' | 'bloomers' | 'thief' | 'blocker'): boolean;
  /** Soaks the Dry-lings on stage away. */
  soak(): void;
  /** Starts a weather front now: 'rain', 'rainbow', 'heatwave' or 'goldenHour'. */
  weather(kind: WeatherKind): boolean;
  /** Gives musician `seat` (0 first) a variant: 'shiny', 'wet', 'rainbow' or 'gold'. */
  variant(seat: number, kind: VariantKind): boolean;
  /** Shows a rewarded offer now: the golden gramophone, or the "next one now" chip. */
  offer(kind: 'gramophone' | 'item'): void;
  /** Owns and uses water paint `id` ('rainbow', 'gold', 'bubblegum', 'galaxy', 'lava', 'own'). */
  paint(id: string): boolean;
  /** A guest star arrives now: 'yeti', 'elephant', 'sloth', 'whale', 'hippo', 'giraffe', 'capybara', 'snail', 'kangaroo', 'moose', 'walrus' or 'alien'. */
  guest(id?: string): boolean;
  /** Sends a wave of thrown musicians now, or one 'whizzer' or 'faller'. */
  wave(kind?: 'wave' | 'whizzer' | 'faller'): boolean;
  /** Gives musician `seat` the motion `kind` now; the kind it got, or null. */
  motion(seat: number, kind: SeatMotion['kind']): string | null;
  /** Plays the Gold Record reveal for a prize kind ('blaster', 'paint', 'granny', 'golden', 'coins') ending on rarity 0 to 3, without saving anything. */
  prize(kind: PrizeKind, rarity?: number): void;
  step(ms: number): void;
}

/** Builds the console helper over the running game. */
export function installConcertDebug(game: Phaser.Game): ConcertDebug {
  const scene = (): ConcertScene | null =>
    game.scene.isActive(CONCERT_SCENE)
      ? (game.scene.getScene(CONCERT_SCENE) as ConcertScene)
      : null;
  return {
    scene,
    state: () => scene()?.debugHooks().state() ?? null,
    give: (coins) => scene()?.debugHooks().give(coins),
    buy: (kind) => scene()?.debugHooks().buy(kind) ?? false,
    fullBand: () => scene()?.debugHooks().fullBand(),
    send: (kind) => scene()?.debugHooks().send(kind),
    enemy: (kind) => scene()?.debugHooks().enemy(kind) ?? false,
    soak: () => scene()?.debugHooks().soak(),
    weather: (kind) => scene()?.debugHooks().weather(kind) ?? false,
    variant: (seat, kind) => scene()?.debugHooks().variant(seat, kind) ?? false,
    offer: (kind) => scene()?.debugHooks().offer(kind),
    paint: (id) => scene()?.debugHooks().paint(id) ?? false,
    guest: (id) => scene()?.debugHooks().guest(id) ?? false,
    wave: (kind) => scene()?.debugHooks().wave(kind) ?? false,
    motion: (seat, kind) => scene()?.debugHooks().motion(seat, kind) ?? null,
    prize: (kind, rarity) => {
      const sc = scene();
      if (sc) playPrizeDemo(sc, kind, rarity);
    },
    step: (ms) => stepGame(game, ms),
  };
}

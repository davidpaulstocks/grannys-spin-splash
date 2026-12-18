/**
 * Dev-only handle on the Concert, from the browser console (`window.__concertDebug`), so a place
 * can be driven and inspected without a person at the controls. Loaded only when `import.meta.env.DEV`.
 *
 *   __concertDebug.state()       // place, seats, padlocks, bank, each musician's place and charge
 *   __concertDebug.give(500)     // coins straight into the bank
 *   __concertDebug.buy('seat')   // buys 'seat', 'blaster' or 'helper' from the bank, as the buy bar does
 *   __concertDebug.fullBand()    // every musician on stage to full speed
 *   __concertDebug.step(3000)    // advances the game 3 s by hand, drawing every frame
 */

import type Phaser from 'phaser';

import type { ConcertScene } from '../scenes/ConcertScene';
import type { ConcertBuyKind, ConcertDebugState } from '../scenes/concert/concertDebugHooks';
import { CONCERT_SCENE } from '../scenes/concert/concertRouting';
import { stepGame } from './stepper';

/** What the console gets. */
export interface ConcertDebug {
  /** The running Concert, or null when none is. */
  scene(): ConcertScene | null;
  state(): ConcertDebugState | null;
  give(coins: number): void;
  buy(kind: ConcertBuyKind): boolean;
  fullBand(): void;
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
    step: (ms) => stepGame(game, ms),
  };
}

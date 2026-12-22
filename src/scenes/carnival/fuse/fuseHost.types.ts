/** What the fuses need from the scene: the run's state, its effects, the pay and the stage's size. */

import type Phaser from 'phaser';

import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHud } from '../CarnivalHud';
import type { CarnivalState } from '../carnivalState';

export interface FuseHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly audio: CarnivalAudio;
  fx(): CarnivalFx;
  hud(): CarnivalHud;
  /** Adds gold to the run (and the round). */
  pay(gold: number, x: number, y: number): void;
  /** Puts the place's first singer on the stage at (x, y). */
  spawnSinger(x: number, y: number): void;
}

/** A payoff plays for a while, then reports done. */
export interface Payoff {
  start(): void;
  /** Returns true once finished. */
  update(dtMs: number): boolean;
  destroy(): void;
}

/** What the boss needs from the scene (kept apart so the boss file stays small). */

import type Phaser from 'phaser';

import type { Bounds, Rng } from './behaviours';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalHud } from './CarnivalHud';
import type { TargetField } from './TargetField';

export interface BossHost {
  readonly scene: Phaser.Scene;
  readonly field: TargetField;
  readonly fx: CarnivalFx;
  readonly hud: CarnivalHud;
  readonly rng: Rng;
  bounds(): Bounds;
  /** Where missiles are aimed: the blaster's muzzle. */
  aimPoint(): { x: number; y: number };
  /** A missile reached Granny. */
  missileLanded(x: number, aimed?: boolean): void;
  /** A missile was shot down: what its pay is multiplied by (jeopardy's "Phew!" doubles a last-moment save). */
  shotDown?(m: { x: number; y: number; vy: number; aimed?: boolean }): number;
  /** Gold paid for a shot-down missile or the boss. */
  pay(gold: number, x: number, y: number): void;
  /** The killing blow lands: hit-stop and a beat of slow motion. */
  defeatImpact(): void;
  /** The villain is gone and the cage takes the stage. */
  cheer(): void;
  /** True once the cage's climax has played out (the rescue waits for it). */
  climaxDone(): boolean;
  /** The fight is over (won, rescued or given up). */
  finished(won: boolean): void;
}

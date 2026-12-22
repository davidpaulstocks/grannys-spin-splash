/** What the props need from the scene (kept apart so each prop file stays small). */

import type Phaser from 'phaser';

import type { CarnivalFx } from '../CarnivalFx';
import type { Box } from '../hidden/hiddenRules';

export interface PropHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly bounds: Box;
  pay(gold: number, x: number, y: number): void;
}

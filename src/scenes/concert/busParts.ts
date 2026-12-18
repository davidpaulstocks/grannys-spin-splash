/** What a built tour bus hands over: its container (origin at the bottom of its wheels, middle of its width), and the few things the ride drives. */

import type Phaser from 'phaser';

export interface BusParts {
  readonly root: Phaser.GameObjects.Container;
  /** Turns the wheels as if the bus had rolled this many container px. */
  readonly spin: (distance: number) => void;
  /** The newest freed bandleader's rider, hidden until it is shown; null when there is none (or the bus is the drawn stand-in). */
  readonly newest: Phaser.GameObjects.Image | null;
  /** The bus's width in container px. */
  readonly width: number;
  /** Where the exhaust comes out, in container px. */
  readonly exhaust: { readonly x: number; readonly y: number };
}

/**
 * Runs the first minute's pop-ups: waits for one to be due and for the stage to be free, shows its
 * arc as shimmering dots, then throws it. Each throw is handed to the director to draw and judge.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { popupStarted } from '../../../../systems/waveFunnel';
import { duePopup } from '../early/earlyScript';
import { popupLaunches } from '../early/popupRules';
import { ghostDots, shimmer } from './waveGhosts';
import type { Launch, WallBox } from './flyerRules';

const DOTS = 6;
const DOTS_LOW = 3;

interface Pending {
  readonly launches: readonly Launch[];
  readonly startedAt: number;
  readonly ghosts: Phaser.GameObjects.Image[][];
  spawned: number;
}

export class PopupRunner {
  private _done = 0;
  private _pending: Pending | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _placeIndex: number,
    private readonly _area: WallBox,
    private readonly _beatMs: number,
    private readonly _rand: () => number,
    private readonly _spawn: (launch: Launch, pick: number) => void,
  ) {}

  /** True while a pop-up's preview or throws are under way. */
  get out(): boolean {
    return this._pending !== null;
  }

  /** How many have been sent (or skipped) so far. */
  get sent(): number {
    return this._done;
  }

  /** One frame: `blocked` says something else owns the stage. */
  update(playMs: number, live: boolean, blocked: boolean, now: number): void {
    const p = this._pending;
    if (p) {
      this._advance(p, now);
      return;
    }
    if (!live || blocked) return;
    const due = duePopup(this._placeIndex, playMs, this._done);
    if (due.dropped) this._done++;
    if (!due.spec) return;
    const launches = popupLaunches(due.spec, this._done, this._area, this._beatMs, this._rand);
    const dots = LOW_POWER ? DOTS_LOW : DOTS;
    this._pending = {
      launches,
      startedAt: now,
      ghosts: launches.map((l) => (l.kind === 'lob' ? ghostDots(this._scene, l, dots) : [])),
      spawned: 0,
    };
    popupStarted(due.spec.kind);
    this._done++;
  }

  private _advance(p: Pending, now: number): void {
    const elapsed = now - p.startedAt;
    shimmer(p.ghosts, elapsed);
    while (p.spawned < p.launches.length && (p.launches[p.spawned]?.t0 ?? Infinity) <= elapsed) {
      for (const d of p.ghosts[p.spawned] ?? []) d.destroy();
      p.ghosts[p.spawned] = [];
      this._spawn(p.launches[p.spawned] as Launch, p.spawned * 3 + 1);
      p.spawned++;
    }
    if (p.spawned >= p.launches.length) this._pending = null;
  }

  /** Takes the preview away. */
  destroy(): void {
    for (const dots of this._pending?.ghosts ?? []) for (const d of dots) d.destroy();
    this._pending = null;
  }
}

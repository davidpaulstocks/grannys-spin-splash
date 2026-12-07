/**
 * The "on-wall" Frenzy meter — a progress ring around each spinner instead
 * of a separate floating bar, so it reads as part of the wall, not
 * floating UI (CLAUDE.md story 2.6). Ported from the reference
 * prototype's `drawRings`, re-skinned to the production hero palette.
 */

import Phaser from 'phaser';

import { MAX_SPINNER_SPEED } from '../entities/spinner/spinner.data';
import { SpinnerState } from '../entities/spinner/spinner.types';
import type { HudSpinnerSnapshot } from '../types/hud';
import { COLOUR } from '../utils/colour';
import { LOW_POWER } from '../config';
import { strokeArc, strokeRing } from '../utils/cheapShapes';

/** Ring sits this many px outside each spinner's own radius. */
const RING_PADDING = 7;
const RING_THICKNESS = 3;
const RING_BACKDROP_ALPHA = 0.15;
const RING_ALPHA = 0.85;

const RING_COLOUR_BY_STATE: Readonly<Partial<Record<SpinnerState, number>>> = {
  [SpinnerState.SLOW]: COLOUR.heatOrange,
  [SpinnerState.MEDIUM]: COLOUR.waterBlue,
  [SpinnerState.FULL]: COLOUR.sunnyGold,
};

const LOW_POWER_EVERY = 3;

export class FrenzyMeterUI {
  private readonly _gfx: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this._gfx = scene.add.graphics();
  }

  private _frame = 0;

  /** Redraws every spinner's progress ring. Call once per frame. */
  update(spinners: readonly HudSpinnerSnapshot[]): void {
    // A phone redraws the rings every third frame: tracing them is the HUD's heaviest job.
    if (LOW_POWER && this._frame++ % LOW_POWER_EVERY !== 0) return;
    this._gfx.clear();
    for (const spinner of spinners) {
      if (spinner.currentSpeed <= 0) continue;

      const pct = spinner.currentSpeed / MAX_SPINNER_SPEED;
      const ringRadius = spinner.r + RING_PADDING;
      const colour = RING_COLOUR_BY_STATE[spinner.currentState] ?? COLOUR.heatOrange;

      this._gfx.lineStyle(RING_THICKNESS, COLOUR.ink, RING_BACKDROP_ALPHA);
      strokeRing(this._gfx, spinner.x, spinner.y, ringRadius);

      this._gfx.lineStyle(RING_THICKNESS, colour, RING_ALPHA);
      strokeArc(
        this._gfx,
        spinner.x,
        spinner.y,
        ringRadius,
        -Math.PI / 2,
        -Math.PI / 2 + pct * Math.PI * 2,
      );
    }
  }
}

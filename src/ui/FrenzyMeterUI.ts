/**
 * The "on-wall" Frenzy meter: a ring round each instrument instead of a separate bar, so the
 * gig's goal is said by the wall itself (CLAUDE.md story 2.6).
 *
 * Rebuilt 2026-12-07 to say the goal without a word (Poki's advice on the owner's earlier game:
 * "make the objective visible from the start"; the owner: use "some effects around the spinners
 * ... rather than adding separate lights"). Every instrument wears an empty ring from the first
 * frame, which fills as it spins up and turns to a thick gold band at full speed; once half the
 * band is at full, the instruments still missing pulse in Mint Green: fill these, and the whole
 * wall is gold.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../config';
import { MAX_SPINNER_SPEED } from '../entities/spinner/spinner.data';
import { hintsMissing } from '../scenes/game/lightShowRules';
import { SpinnerState } from '../entities/spinner/spinner.types';
import type { HudSpinnerSnapshot } from '../types/hud';
import { strokeArc, strokeRing } from '../utils/cheapShapes';
import { COLOUR } from '../utils/colour';

/** The ring sits this many px outside each instrument's own radius. */
const RING_PADDING = 8;
const RING = { empty: 5, filling: 6, full: 9 } as const;
const EMPTY_ALPHA = 0.3;
const RING_ALPHA = 0.95;
/** The pulsing hint ring: how far outside the ring it sits, how far it breathes, and how fast. */
const HINT = { gap: 8, breathe: 5, thickness: 5, periodMs: 520, alpha: 0.9 } as const;

const RING_COLOUR_BY_STATE: Readonly<Partial<Record<SpinnerState, number>>> = {
  [SpinnerState.SLOW]: COLOUR.heatOrange,
  [SpinnerState.MEDIUM]: COLOUR.waterBlue,
  [SpinnerState.FULL]: COLOUR.sunnyGold,
};

const LOW_POWER_EVERY = 3;
const TOP = -Math.PI / 2;
const TURN = Math.PI * 2;

export class FrenzyMeterUI {
  private readonly _gfx: Phaser.GameObjects.Graphics;
  private _frame = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    this._gfx = _scene.add.graphics();
  }

  /** Redraws every instrument's ring. Call once per frame. */
  update(spinners: readonly HudSpinnerSnapshot[]): void {
    // A phone redraws the rings every third frame: tracing them is the HUD's heaviest job.
    if (LOW_POWER && this._frame++ % LOW_POWER_EVERY !== 0) return;
    const g = this._gfx;
    g.clear();
    const full = spinners.filter((s) => s.currentState === SpinnerState.FULL).length;
    const hint = hintsMissing(full, spinners.length);
    const breath = (Math.sin((this._scene.time.now / HINT.periodMs) * TURN) + 1) / 2;
    for (const spinner of spinners) {
      const radius = spinner.r + RING_PADDING;
      if (spinner.currentState === SpinnerState.FULL) {
        g.lineStyle(RING.full + 4, COLOUR.ink, RING_ALPHA);
        strokeRing(g, spinner.x, spinner.y, radius);
        g.lineStyle(RING.full, COLOUR.sunnyGold, 1);
        strokeRing(g, spinner.x, spinner.y, radius);
        continue;
      }
      g.lineStyle(RING.empty, COLOUR.ink, EMPTY_ALPHA);
      strokeRing(g, spinner.x, spinner.y, radius);
      if (spinner.currentSpeed > 0) {
        const colour = RING_COLOUR_BY_STATE[spinner.currentState] ?? COLOUR.heatOrange;
        const share = spinner.currentSpeed / MAX_SPINNER_SPEED;
        g.lineStyle(RING.filling, colour, RING_ALPHA);
        strokeArc(g, spinner.x, spinner.y, radius, TOP, TOP + share * TURN);
      }
      if (hint) {
        g.lineStyle(HINT.thickness, COLOUR.mintGreen, HINT.alpha);
        strokeRing(g, spinner.x, spinner.y, radius + HINT.gap + breath * HINT.breathe);
      }
    }
  }
}

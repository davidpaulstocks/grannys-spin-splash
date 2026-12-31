/** The glue that lets PowerMeter use the heat in a handful of lines: one object per meter that holds the FX, the stage memory and the sounds. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { pullSound } from '../../../audio/garden/ambience/PullSound';
import { superCharge } from '../superbomb/superState';
import { HeatFx, type HeatFrame } from './HeatFx';
import { heatHook } from './heatHook';
import { buzzFor, heatColour, shakeAt, stageOf, tickHz, tickSteps, type Ticks } from './heatRules';
import { heatBuzz, heatSound } from './heatSound';

export class HeatBridge {
  private readonly _fx: HeatFx | null;
  private _stage = 0 as 0 | 1 | 2 | 3;
  private _level = 0;

  /** `fx` false: colour, shake and sounds only, with no bubbles or steam. */
  constructor(scene: Phaser.Scene, depth: number, fx = true) {
    this._fx = fx ? new HeatFx(scene, depth) : null;
  }

  /** The liquid's colour this frame (also what the landing mark and ghost take), and the shake. */
  look(
    level: number,
    ticks: Ticks,
    ready: boolean,
    now: number,
  ): { colour: number; shake: number; stage: 0 | 1 | 2 | 3 } {
    const stage = stageOf(level, ticks, ready);
    const colour = heatColour(level, ticks, ready, now);
    heatHook.colour = colour;
    return { colour, shake: shakeAt(now, ready, LOW_POWER), stage };
  }

  /** Bubbles and steam, and the sounds on the way up (only while pulling). */
  step(f: HeatFrame, level: number, pulling: boolean): void {
    this._fx?.update(f);
    pullSound.update(level, pulling, superCharge.share);
    if (pulling) {
      const steps = tickSteps(this._level, level);
      if (f.stage > this._stage) {
        heatSound(f.stage === 3 ? 'full' : 'row', tickHz(level), f.now);
        heatBuzz(buzzFor(this._stage, f.stage));
      } else if (steps > 0) heatSound('tick', tickHz(level), f.now);
    }
    this._stage = f.stage;
    this._level = level;
  }

  hide(): void {
    this._fx?.hide();
    pullSound.release();
    heatHook.colour = null;
    this._stage = 0;
    this._level = 0;
  }

  destroy(): void {
    this._fx?.destroy();
    if (heatHook.colour !== null) heatHook.colour = null;
  }
}

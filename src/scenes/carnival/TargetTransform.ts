/** The code-only transform layer of a character: swaps its picture, glows, pops and crowns it by state. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { ART } from './carnivalArt';
import { recipeFor } from './gang/gangRules';
import { pictureFor, popScale, stateFor } from './transform';
import { CROWN_EVERY_S, HALO_SIZE, type StateRecipe, type TState } from './transform.data';

const HALO_DEPTH = 9;

export class TargetTransform {
  state: TState = 'dormant';
  private readonly _halo: Phaser.GameObjects.Image;
  private _sinceChange = Infinity;
  private _age = 0;
  private _crown = 0;
  /** Asked for confetti at (x, y) while a showpiece. */
  onCrown: ((x: number, y: number) => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly _base: string,
    private readonly _states: readonly string[] | undefined,
    private readonly _needed: number,
    private readonly _hasShowpiece: boolean,
    private readonly _gang = false,
  ) {
    this._halo = scene.add.image(0, 0, ART.halo).setDepth(HALO_DEPTH).setVisible(false);
  }

  get recipe(): StateRecipe {
    return recipeFor(this.state, this._hasShowpiece, this._gang);
  }

  /** A hit landed: `hits` is how many it has taken. Returns the new texture key when the look changed. */
  hit(hits: number, exists: (key: string) => boolean): string | null {
    const next = stateFor(hits, this._needed, this._hasShowpiece);
    if (next === this.state) return null;
    this.state = next;
    this._sinceChange = 0;
    return pictureFor(next, this._base, this._states, exists);
  }

  /** The picture the dormant look shows. */
  initialKey(exists: (key: string) => boolean): string {
    return pictureFor('dormant', this._base, this._states, exists);
  }

  /** Scale multiplier now: the state's size, its pulse and the pop after a change. */
  scaleMul(): number {
    const r = this.recipe;
    return (
      r.scale *
      (1 + r.pulse * Math.sin(this._age * r.pulseSpeed)) *
      popScale(this._sinceChange * 1000)
    );
  }

  /** Per frame; positions the halo at (x, y) for a body of `size` px. */
  update(dt: number, x: number, y: number, size: number): void {
    this._age += dt;
    this._sinceChange += dt;
    const r = this.recipe;
    const on = r.haloAlpha > 0;
    this._halo.setVisible(on);
    if (on) {
      this._halo
        .setPosition(x, y)
        .setTint(r.haloColour)
        .setAlpha(r.haloAlpha * (0.8 + 0.2 * Math.sin(this._age * 6)))
        .setScale((BAKED_SCALE * (size * HALO_SIZE)) / 200)
        .setRotation(this._age * r.haloSpin);
    }
    if (r.crown) {
      this._crown += dt;
      if (this._crown >= CROWN_EVERY_S) {
        this._crown = 0;
        this.onCrown?.(x, y - size * 0.5);
      }
    }
  }

  destroy(): void {
    this._halo.destroy();
  }
}

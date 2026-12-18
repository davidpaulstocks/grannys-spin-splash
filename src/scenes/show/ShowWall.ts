/**
 * The Show's band on the wall. Each act lays the wall out again for a bigger band: the new wall is
 * built with the shared wall builder, every musician already playing hands their motion to the
 * spinner that takes their seat (`Spinner.adoptMotion`) and slides to the new place within
 * SLIDE_MS, and the new musicians pop in. The array of spinners is one object for the scene's whole
 * life (the water's collisions hold on to it) and is changed in place.
 */

import type Phaser from 'phaser';

import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { buildWall, wallAreaFor } from '../../entities/world/wallBuilder';
import type { WorldDef } from '../../entities/world/world.types';
import { layoutBand } from '../../utils/grid';
import { EASE } from '../../utils/tween';
import { bandMaxPerRow, gigWallArea } from '../game/gigLayout';
import { SLIDE_MS, gigForBand } from './showRules';

/** A new musician fades in over this long, ms. */
const POP_IN_MS = 320;

/** The left-right position (-1 to 1) of each seat in a band of `count`, for seating the orchestra. */
export function seatPans(world: WorldDef, count: number, screenWidth: number): readonly number[] {
  const area = gigWallArea(wallAreaFor(world));
  const { positions } = layoutBand(
    count,
    area.x,
    area.y,
    area.width,
    area.height,
    bandMaxPerRow(count),
  );
  return positions.map((p) => (p.x / screenWidth) * 2 - 1);
}

export class ShowWall {
  /** The musicians on stage, seat by seat. Changed in place by `layOut`. */
  readonly spinners: Spinner[] = [];

  /** How many times the wall has been laid out (whoever moves the musicians draws its plan again when it changes). */
  layouts = 0;
  /** The Concert sets this: it moves the musicians itself, so the wall adds no random drift of its own. */
  ownMotion = false;
  /** Called at the end of every layout (the Concert's motion plans the new wall at once). */
  onLaidOut: (() => void) | null = null;
  private readonly _homes = new WeakMap<Spinner, { x: number; y: number }>();

  /** The Concert sets this: which place of the `count + 1` the ghost seat stands in (undefined: the last). */
  ghostSlotOf: (count: number) => number | undefined = () => undefined;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _world: WorldDef,
    private readonly _talents: GrannyTalents,
  ) {}

  /**
   * Lays the wall out for `count` musicians of act `act`: the first time, or again for a bigger act.
   * `reserve` leaves that many empty places at the end of the layout (the Concert's ghost seat
   * stands in the next one), so the musicians sit where a band of `count + reserve` would put them.
   */
  layOut(count: number, act = 0, reserve = 0): void {
    const old = [...this.spinners];
    const skip = reserve > 0 ? this.ghostSlotOf(count) : undefined;
    const gig = gigForBand(this._world, count + reserve, act);
    const fresh = buildWall(
      this._scene,
      this._world,
      this.ownMotion ? { ...gig, moving: 0 } : gig,
      this._talents,
      skip,
    );
    for (const spare of fresh.splice(count)) spare.destroy();
    for (const spinner of fresh) this._homes.set(spinner, { x: spinner.x, y: spinner.y });
    this.layouts++;
    fresh.forEach((spinner, seat) => {
      const before = old[seat];
      if (before) {
        const target = { x: spinner.x, y: spinner.y };
        spinner.adoptMotion(before);
        spinner.setPosition(before.x, before.y);
        this._scene.tweens.add({
          targets: spinner,
          x: target.x,
          y: target.y,
          duration: SLIDE_MS,
          ease: EASE.standardOut,
        });
      } else if (old.length > 0) {
        spinner.setAlpha(0).pulse(1);
        this._scene.tweens.add({ targets: spinner, alpha: 1, duration: POP_IN_MS });
      }
    });
    for (const spinner of old) spinner.destroy();
    this.spinners.splice(0, this.spinners.length, ...fresh);
    this.onLaidOut?.();
  }

  /** Where a musician sits in the layout, wherever it has slid or been moved to. */
  homeOf(spinner: Spinner): { readonly x: number; readonly y: number } {
    return this._homes.get(spinner) ?? { x: spinner.x, y: spinner.y };
  }

  /** The world this wall belongs to. */
  get world(): WorldDef {
    return this._world;
  }

  /** The mean of the musicians' speeds as fractions of full, for the wetness. */
  charges(maxSpeed: number): number[] {
    return this.spinners.map((s) => s.playingSpeed / maxSpeed);
  }
}

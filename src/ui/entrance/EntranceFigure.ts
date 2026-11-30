/**
 * The granny in her spotlight, for the entrance: the cone and pool of light on the floor, her
 * picture standing on its mark, and the silhouette that covers it until the light finds her.
 * `pose(elapsed)` draws her as `entranceTiming.ts` says for that moment.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { GAME_WIDTH } from '../../config';
import type { GrannyPose } from '../../entities/granny/granny.types';
import { COLOUR, shade } from '../../utils/colour';
import { view } from '../../utils/view';
import { entrancePose } from './entranceTiming';

/** Where her feet stand and how tall she is, on the 1280x720 screen. */
export const ENTRANCE_FLOOR_Y = 464;
export const ENTRANCE_GRANNY_HEIGHT = 372;

const CENTRE_X = GAME_WIDTH / 2;
const SPOT_WIDTH = 460;
const SPOT_HEIGHT = 76;
const SPOT_ALPHA = 0.3;
const CONE_TOP_HALF = 46;
const CONE_ALPHA = 0.1;
/** The silhouette: lighter than the Ink screen, so her shape reads before the light finds her. */
const SILHOUETTE = shade(COLOUR.ink, 2.1);

export class EntranceFigure {
  /** The spotlight (cone and floor pool), built hidden: the entrance fades it in. */
  readonly spot: Phaser.GameObjects.Graphics;
  private readonly _lit: Phaser.GameObjects.Image;
  private readonly _dark: Phaser.GameObjects.Image;
  private _shown: GrannyPose | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    root: Phaser.GameObjects.Container,
    private readonly _grannyId: string,
  ) {
    const floor = ENTRANCE_FLOOR_Y;
    // The cone comes down from the top of the screen, which is above the design box on an upright phone.
    const top = view.top;
    this.spot = _scene.add.graphics().setAlpha(0);
    this.spot.fillStyle(COLOUR.cloud, CONE_ALPHA);
    this.spot.fillTriangle(
      CENTRE_X - CONE_TOP_HALF,
      top,
      CENTRE_X + CONE_TOP_HALF,
      top,
      CENTRE_X + SPOT_WIDTH / 2,
      floor,
    );
    this.spot.fillTriangle(
      CENTRE_X - CONE_TOP_HALF,
      top,
      CENTRE_X - SPOT_WIDTH / 2,
      floor,
      CENTRE_X + SPOT_WIDTH / 2,
      floor,
    );
    this.spot.fillStyle(COLOUR.cloud, SPOT_ALPHA);
    this.spot.fillEllipse(CENTRE_X, floor, SPOT_WIDTH, SPOT_HEIGHT);
    this._lit = _scene.add.image(CENTRE_X, floor, this._key('back')).setOrigin(0.5, 1).setAlpha(0);
    this._dark = _scene.add
      .image(CENTRE_X, floor, this._key('back'))
      .setOrigin(0.5, 1)
      .setTintFill(SILHOUETTE)
      .setAlpha(0);
    root.add([this.spot, this._lit, this._dark]);
  }

  /** Draws her as she stands `elapsedMs` into the entrance. */
  pose(elapsedMs: number): void {
    const p = entrancePose(elapsedMs);
    if (p.pose !== this._shown && this._scene.textures.exists(this._key(p.pose))) {
      this._shown = p.pose;
      this._lit.setTexture(this._key(p.pose));
      this._dark.setTexture(this._key(p.pose));
    }
    const base = ENTRANCE_GRANNY_HEIGHT / this._lit.frame.height;
    for (const image of [this._lit, this._dark]) {
      image.setScale(base * p.size * p.scaleX, base * p.size);
      image.setY(ENTRANCE_FLOOR_Y + p.drop * ENTRANCE_GRANNY_HEIGHT);
    }
    this._lit.setAlpha(p.alpha);
    this._dark.setAlpha(p.alpha * p.shade);
  }

  private _key(pose: GrannyPose): string {
    return SPRITE_KEYS.grannyPose(this._grannyId, pose);
  }
}

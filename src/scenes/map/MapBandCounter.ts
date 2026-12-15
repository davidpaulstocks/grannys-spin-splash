/**
 * The band counter on the map: a pill with the newest rescued bandleader's face (a dark silhouette
 * of the first one until anyone is rescued) and "N / 25". It sits beside the restored-stars pill.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { helperCount } from '../show/helpers/helperRules';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { pillRadius } from '../../utils/math';
import { widthAtHeight } from '../../utils/onDemandArt';
import { textStyle } from '../../utils/typography';
import { BAND_PILL_WIDTH } from './mapLayout';

const HEIGHT = 52;
const OUTLINE = 4;
const FACE_HEIGHT = 44;
const FACE_INSET = 30;
const TEXT_INSET = 28;
const SILHOUETTE_ALPHA = 0.55;
const POP_SCALE = 1.25;
const POP_MS = 160;
const DEPTH = 20;
/** The helpers line sits this far under the pill's middle. */
const HELPERS_DROP = HEIGHT / 2 + 16;

export class MapBandCounter {
  readonly container: Phaser.GameObjects.Container;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _helpers: Phaser.GameObjects.Text;
  private _face: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
    count: number,
    newestId: string | null,
  ) {
    const width = BAND_PILL_WIDTH;
    const bg = _scene.add.graphics();
    bg.fillStyle(COLOUR.cloud, 0.96);
    bg.fillRoundedRect(-width / 2, -HEIGHT / 2, width, HEIGHT, pillRadius(width, HEIGHT));
    bg.lineStyle(OUTLINE, COLOUR.ink, 1);
    bg.strokeRoundedRect(-width / 2, -HEIGHT / 2, width, HEIGHT, pillRadius(width, HEIGHT));
    this._text = _scene.add
      .text(
        TEXT_INSET,
        0,
        this._label(count),
        textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    this._helpers = _scene.add
      .text(0, HELPERS_DROP, '', textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5);
    this.container = _scene.add.container(x, y, [bg, this._text, this._helpers]).setDepth(DEPTH);
    this.set(count, newestId);
  }

  /** Shows `count` rescued and the face of `newestId` (the first place's silhouette when none is rescued). */
  set(count: number, newestId: string | null, pop = false): void {
    this._text.setText(this._label(count));
    const helpers = helperCount(1, count);
    this._helpers.setText(helpers > 0 ? `${helpers} ${helpers === 1 ? 'helper' : 'helpers'}` : '');
    const id = newestId ?? MAP_PLACES[0]?.id ?? '';
    const def = bandleaderFor(id);
    this._face?.destroy();
    this._face = null;
    if (!def || !this._scene.textures.exists(def.spriteKey)) return;
    const face = this._scene.add
      .image(-BAND_PILL_WIDTH / 2 + FACE_INSET, 0, def.spriteKey)
      .setDisplaySize(widthAtHeight(this._scene, def.spriteKey, FACE_HEIGHT), FACE_HEIGHT);
    if (newestId === null) face.setTintFill(COLOUR.ink).setAlpha(SILHOUETTE_ALPHA);
    this.container.add(face);
    this._face = face;
    if (pop) {
      this._scene.tweens.add({
        targets: this.container,
        scale: POP_SCALE,
        duration: POP_MS,
        yoyo: true,
      });
    }
  }

  private _label(count: number): string {
    return `${count} / ${MAP_PLACES.length}`;
  }
}

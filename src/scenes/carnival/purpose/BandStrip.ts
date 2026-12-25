/**
 * The band so far: the musicians already freed, as round stickers in a row at the bottom-right corner,
 * newest nearest the edge, each bobbing on the beat in turn (a "+N" sticker when there are more than fit).
 * They hop in one after another as a place opens, so the band is seen growing from place to place. Shown
 * only once one has been freed; the place's own musician (still caged) is never in it. No words.
 */

import Phaser from 'phaser';

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { queuePicture } from '../../../utils/onDemandArt';
import { FONT_FAMILY } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { leaderKey } from '../carnivalLoad';
import { freedIndices, type AlbumSave } from '../win/album';
import { bandFaces } from './closeUpRules';
import { BAND } from './purpose.data';

const DEPTH = 40;
const DISC_KEY = 'purpose_band_disc';
const DISC_HALF = 40;

interface Face {
  readonly disc: Phaser.GameObjects.Image;
  readonly pic: Phaser.GameObjects.Image | Phaser.GameObjects.Text | null;
  readonly key: string;
  readonly x: number;
  readonly y: number;
}

export class BandStrip {
  private readonly _faces: Face[] = [];
  private _ms = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    save: AlbumSave,
    placeId: string,
  ) {
    const ids = MAP_PLACES.filter((_, i) => freedIndices(save).has(i))
      .map((p) => p.id)
      .filter((id) => id !== placeId);
    if (ids.length === 0) return;
    const k = view.portrait ? 'portrait' : 'landscape';
    const size = BAND.facePx[k];
    const { shown, more } = bandFaces(
      ids,
      BAND.maxShown[k] - (ids.length > BAND.maxShown[k] ? 1 : 0),
    );
    bakeGraphics(_scene, DISC_KEY, DISC_HALF, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, DISC_HALF);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, DISC_HALF - 5);
    });
    const slots: (string | null)[] = [...(more > 0 ? [null] : []), ...shown];
    const y = view.bottom - BAND.bottomPx[k] - size / 2;
    const right = view.right - BAND.sidePx - size / 2;
    let fetching = false;
    slots.forEach((id, i) => {
      const x = right - (slots.length - 1 - i) * (size + BAND.gapPx);
      const disc = _scene.add.image(x, y, DISC_KEY).setDepth(DEPTH).setDisplaySize(size, size);
      let pic: Face['pic'] = null;
      const key = id ? leaderKey(id) : '';
      if (!id) {
        pic = _scene.add
          .text(x, y, `+${more}`, {
            fontFamily: FONT_FAMILY,
            fontSize: `${Math.round(size * 0.4)}px`,
            color: COLOUR_HEX.ink,
            fontStyle: '700',
          })
          .setOrigin(0.5)
          .setDepth(DEPTH + 0.1);
      } else if (_scene.textures.exists(key)) {
        pic = this._pic(key, x, y, size);
      } else {
        queuePicture(_scene, key, `sprites/bandleaders/${id}.webp`);
        fetching = true;
      }
      this._faces.push({ disc, pic, key, x, y });
    });
    if (fetching) {
      _scene.load.once(Phaser.Loader.Events.COMPLETE, () => this._fill(size));
      if (!_scene.load.isLoading()) _scene.load.start();
    }
  }

  private _pic(key: string, x: number, y: number, size: number): Phaser.GameObjects.Image {
    const img = this._scene.add.image(x, y, key).setDepth(DEPTH + 0.1);
    const s = (size * 0.84) / Math.max(img.width, img.height);
    return img.setScale(s);
  }

  /** Pictures that arrived late take their place. */
  private _fill(size: number): void {
    this._faces.forEach((f, i) => {
      if (f.pic || !f.key || !this._scene.textures.exists(f.key)) return;
      this._faces[i] = { ...f, pic: this._pic(f.key, f.x, f.y, size) };
    });
  }

  /** One frame: the hop in, then the bob on the beat, each face a step after the last. */
  update(dtMs: number, hidden: boolean): void {
    this._ms += dtMs;
    this._faces.forEach((f, i) => {
      const t = this._ms - i * 120;
      const hop = t < 0 ? 0 : t < BAND.joinMs ? Phaser.Math.Easing.Back.Out(t / BAND.joinMs) : 1;
      const beat = ((this._ms + i * (BAND.beatMs / 4)) % BAND.beatMs) / BAND.beatMs;
      const bob = Math.abs(Math.sin(beat * Math.PI)) * BAND.bobPx;
      const y = f.y + (1 - hop) * 60 - bob;
      const a = hidden ? 0 : Math.min(1, hop * 1.5);
      f.disc.setY(y).setAlpha(a);
      f.pic?.setY(y).setAlpha(a);
    });
  }

  destroy(): void {
    for (const f of this._faces) {
      f.disc.destroy();
      f.pic?.destroy();
    }
  }
}

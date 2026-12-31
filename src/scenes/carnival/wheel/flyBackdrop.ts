/**
 * What lies round the painted map when a long hop is looked at from so high that the painting is narrower
 * than the screen: its own colours, blurred and carried out to the screen's edges, and a cream page edge
 * round the painting, so the map reads as a storybook page and never as a strip on a blank ground.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { COLOUR } from '../../../utils/colour';
import { bakeWhite } from './upliftArt';
import type { MapGeo } from './flyRules';

/** The blurred colours' picture: pixels a panel along the map, pixels across it. */
const ALONG = 10;
const ACROSS = 6;
/** How far the colours reach, in widths of the painting. */
const SPREAD = 6;
/** The page's edge, screen px: the cream border and the ink line round it. */
const PAGE_PX = 9;
const INK_PX = 4;
/** The colours round the page are held back, so the page is the bright thing. */
const AROUND = 0xb2bfe6;
/** The ground before a panel is in. */
const GROUND = '#7cc24a';
/** One panel's colours are read at a time, this far apart: each means unpacking a big painting, and eight at once stood a slow phone still for half a second. */
const READ_GAP_MS = 60;
let made = 0;

export class FlyBackdrop {
  private readonly _key = `fly-colours-${made++}`;
  private readonly _canvas: Phaser.Textures.CanvasTexture | null;
  private readonly _ink: Phaser.GameObjects.Image;
  private readonly _page: Phaser.GameObjects.Image;
  private readonly _waiting: number[] = [];
  private _readAt = -Infinity;

  /** Adds itself to the map's own container (map px), under everything. */
  constructor(
    private readonly _scene: Phaser.Scene,
    world: Phaser.GameObjects.Container,
    private readonly _g: MapGeo,
  ) {
    const g = _g;
    const long = ALONG * g.panels.length;
    this._canvas = _scene.textures.createCanvas(
      this._key,
      g.wide ? long : ACROSS,
      g.wide ? ACROSS : long,
    );
    const at = [g.w / 2, g.h / 2] as const;
    if (this._canvas) {
      const c = this._canvas.context;
      c.fillStyle = GROUND;
      c.fillRect(0, 0, this._canvas.width, this._canvas.height);
      this._canvas.refresh();
      const out = _scene.add.image(...at, this._key);
      // Past the map's two ends as well, where its first and last colours run on.
      out
        .setDisplaySize(g.w * (g.wide ? 1.12 : SPREAD), g.h * (g.wide ? SPREAD : 1.12))
        .setTint(AROUND);
      world.add(out);
    }
    this._ink = _scene.add.image(...at, bakeWhite(_scene)).setTint(COLOUR.ink);
    this._page = _scene.add.image(...at, bakeWhite(_scene)).setTint(COLOUR.cloud);
    world.add([this._ink, this._page]);
  }

  /** Panel `i` is in: its colours join the blur in their turn (`step`). */
  take(i: number): void {
    this._waiting.push(i);
  }

  /** One frame at `ms`: the next waiting panel's colours, when it is time. */
  step(ms: number): void {
    if (this._waiting.length === 0 || ms - this._readAt < READ_GAP_MS) return;
    this._readAt = ms;
    this._read(this._waiting.shift() as number);
  }

  private _read(i: number): void {
    const c = this._canvas?.context;
    if (!c) return;
    const src = this._scene.textures
      .get(SPRITE_KEYS.mapSlice(this._g.wide, i))
      .getSourceImage() as CanvasImageSource;
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (this._g.wide) c.drawImage(src, i * ALONG, 0, ALONG, ACROSS);
    else c.drawImage(src, 0, i * ALONG, ACROSS, ALONG);
    this._canvas?.refresh();
  }

  /** The page's edge keeps its thickness on the screen at any height (`unit` map px to a screen px). */
  update(unit: number): void {
    const size = (img: Phaser.GameObjects.Image, px: number): void => {
      img.setDisplaySize(this._g.w + 2 * px * unit, this._g.h + 2 * px * unit);
    };
    size(this._page, PAGE_PX);
    size(this._ink, PAGE_PX + INK_PX);
  }

  destroy(): void {
    if (this._scene.textures.exists(this._key)) this._scene.textures.remove(this._key);
  }
}

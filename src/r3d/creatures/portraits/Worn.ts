/** Pictures wearing a baked one for a single drawing, and what they go back to. */

import type { Img } from '../castList';

export interface Wear {
  readonly key: string;
  /** Half as large, for where it is shown small. */
  readonly small?: string;
  readonly frame: string;
  readonly cell: number;
  /** The model's own box with the room left round it. */
  readonly room: number;
}

export class Worn {
  private readonly _was: {
    img: Img;
    key: string;
    frame: string | number;
    x: number;
    y: number;
    sx: number;
    sy: number;
  }[] = [];

  put(img: Img, w: Wear): void {
    const { x, y, scaleX: sx, scaleY: sy, originX: ox, originY: oy } = img;
    const [iw, ih] = [img.width, img.height];
    this._was.push({ img, key: img.texture.key, frame: img.frame.name, x, y, sx, sy });
    const zoom = Math.abs(img.getWorldTransformMatrix().scaleY) * img.scene.cameras.main.zoom;
    const seen = Math.max(iw, ih) * w.room * zoom;
    const small =
      w.small !== undefined && seen < w.cell * 0.6 && img.scene.textures.exists(w.small);
    const cell = small ? w.cell / 2 : w.cell;
    const k = (Math.max(iw, ih) * w.room) / cell;
    img.setTexture(small ? (w.small ?? w.key) : w.key, w.frame).setScale(sx * k, sy * k);
    // Its middle stays where the picture's was.
    img.x = x + (0.5 - ox) * (iw * sx - cell * sx * k);
    img.y = y + (0.5 - oy) * (ih * sy - cell * sy * k);
  }

  off(): void {
    for (const w of this._was)
      if (w.img.active) w.img.setTexture(w.key, w.frame).setScale(w.sx, w.sy).setPosition(w.x, w.y);
    this._was.length = 0;
  }
}

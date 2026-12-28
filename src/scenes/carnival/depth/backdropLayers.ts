/**
 * The painted backdrop at three depths for the price of one: the same picture, drawn as a few level
 * strips in one batch, each sliding by its own depth (sky, wall, floor), so the floor runs under the
 * wall as the view leans and no seam or second picture is needed.
 */

import Phaser from 'phaser';

import { r3dWanted } from '../../../r3d/r3dFlag';
import { view } from '../../../utils/view';
import { LAYERS } from './depth.data';
import { slideAt, spareScale, type Lean } from './depthRules';

interface Batcher {
  setGameObject(o: unknown, frame: unknown): number;
  shouldFlush(n: number): boolean;
  flush(): void;
  batchQuad(...a: unknown[]): boolean;
}
type Draw = (r: unknown, src: Phaser.GameObjects.Image, cam: unknown, parent?: unknown) => void;
type Drawn = Phaser.GameObjects.Image & { renderWebGL?: Draw };

/** The scene's painted backdrop: the lowest picture there is. */
export function findBackdrop(scene: Phaser.Scene): Phaser.GameObjects.Image | null {
  const first = scene.children.list[0];
  return first instanceof Phaser.GameObjects.Image && first.depth <= -100 ? first : null;
}

const white = 0xffffff;

export class BackdropLayers {
  lean: Lean = { x: 0, y: 0 };
  private _on: Drawn | null = null;

  /** Takes over how `image` is drawn (again after the scene swaps it). */
  follow(image: Phaser.GameObjects.Image | null): void {
    if (image === this._on) return;
    this.release();
    this._on = image;
    if (this._on) this._on.renderWebGL = (_r, src, cam, parent) => this._draw(src, cam, parent);
  }

  /** The backdrop is drawn as before. */
  release(): void {
    if (this._on) delete this._on.renderWebGL;
    this._on = null;
  }

  private _draw(src: Phaser.GameObjects.Image, cam: unknown, parent: unknown): void {
    const camera = cam as Phaser.Cameras.Scene2D.Camera;
    camera.addToRenderList(src);
    const pipe = src.pipeline as unknown as Batcher & {
      manager: { set(p: unknown, o: unknown): void };
    };
    pipe.manager.set(pipe, src);
    const m = Phaser.GameObjects.GetCalcMatrix(
      src,
      camera,
      parent as Phaser.GameObjects.Components.TransformMatrix,
    ).calc;
    const f = src.frame;
    // With the 3D camera on, the picture's own spare edge is for the camera: it must cover all of itself.
    const { displayWidth: dw, displayHeight: dh } = src;
    const grow = r3dWanted()
      ? spareScale(dw, dh, dw, dh)
      : spareScale(dw, dh, view.width, view.height);
    const foot = LAYERS.floorAt[f.height > f.width ? 'tall' : 'wide'];
    const tint = Phaser.Renderer.WebGL.Utils.getTintAppendFloatAlpha(
      white,
      camera.alpha * src.alpha,
    );
    const half = (f.width / 2) * grow;
    const n = LAYERS.strips;
    /** The strip edge at `v`: its two ends on the canvas. */
    const at = (v: number): [number, number, number, number] => {
      const s = slideAt(v, foot, this.lean);
      const y = (v - 0.5) * f.height * grow + s.y / src.scaleY;
      const x = s.x / src.scaleX;
      return [m.getX(x - half, y), m.getY(x - half, y), m.getX(x + half, y), m.getY(x + half, y)];
    };
    let [lx, ly, rx, ry] = at(0);
    for (let i = 1; i <= n; i++) {
      const v0 = (i - 1) / n;
      const v1 = i / n;
      const [lx1, ly1, rx1, ry1] = at(v1);
      if (pipe.shouldFlush(6)) pipe.flush();
      const unit = pipe.setGameObject(src, f);
      const tv = f.v0 + (f.v1 - f.v0) * v0;
      const bv = f.v0 + (f.v1 - f.v0) * v1;
      // prettier-ignore
      pipe.batchQuad(src, lx, ly, lx1, ly1, rx1, ry1, rx, ry, f.u0, tv, f.u1, bv,
        tint, tint, tint, tint, 0, f.glTexture, unit);
      [lx, ly, rx, ry] = [lx1, ly1, rx1, ry1];
    }
  }
}

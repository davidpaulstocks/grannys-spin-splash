/** The bush and the tree drawn on the stage itself, so that they stand in depth between the creatures behind them and those in front. They copy the game's own pictures of them, which are not drawn meanwhile. */

import type Phaser from 'phaser';
import { Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Texture, type Scene } from 'three';

import { MID } from '../project';
import { ORDER } from './creatures.data';

type Img = Phaser.GameObjects.Image;

export class CoverQuads {
  private readonly _quads = new Map<Img, Mesh<PlaneGeometry, MeshBasicMaterial>>();
  private _map: Texture | null = null;

  constructor(private readonly _scene: Scene) {}

  /** Lays every cover's quad over its picture, at depth `z` (`k`: scaled about the eye to match). */
  step(
    pictures: readonly Img[],
    eye: { readonly x: number; readonly y: number },
    slot: { readonly z: number; readonly k: number },
  ): void {
    for (const img of pictures) {
      const quad = this._quads.get(img) ?? this._make(img);
      quad.visible = img.visible;
      const x = img.x - MID.x;
      const y = MID.y - img.y;
      quad.position.set(eye.x + (x - eye.x) * slot.k, eye.y + (y - eye.y) * slot.k, slot.z);
      quad.scale.set(img.displayWidth * slot.k, img.displayHeight * slot.k, 1);
      quad.rotation.z = -img.rotation;
      quad.material.opacity = img.alpha;
    }
  }

  private _make(img: Img): Mesh<PlaneGeometry, MeshBasicMaterial> {
    const f = img.frame;
    if (!this._map) {
      this._map = new Texture(f.source.image as HTMLImageElement);
      this._map.colorSpace = SRGBColorSpace;
      this._map.flipY = false;
      this._map.needsUpdate = true;
    }
    // It stands on its foot, the picture's bottom middle.
    const g = new PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const [w, h] = [f.source.width, f.source.height];
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (f.cutX + uv.getX(i) * f.cutWidth) / w,
        (f.cutY + (1 - uv.getY(i)) * f.cutHeight) / h,
      );
    const m = new MeshBasicMaterial({ map: this._map, transparent: true, depthWrite: false });
    const quad = new Mesh(g, m);
    quad.renderOrder = ORDER.cover;
    quad.frustumCulled = false;
    this._scene.add(quad);
    this._quads.set(img, quad);
    return quad;
  }

  destroy(): void {
    for (const q of this._quads.values()) {
      this._scene.remove(q);
      q.geometry.dispose();
      q.material.dispose();
    }
    this._quads.clear();
    this._map?.dispose();
    this._map = null;
  }
}

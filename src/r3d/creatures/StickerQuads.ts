/** The game's own pictures laid on the stage at a depth: the bush, the tree, a halo, and any creature with no model, so that nothing is drawn over a body it stands behind. */

import Phaser from 'phaser';
import {
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Texture,
  type Scene,
} from 'three';

import { ORDER } from './creatures.data';

type Img = Phaser.GameObjects.Image;
type Quad = Mesh<PlaneGeometry, MeshBasicMaterial>;

export interface Laid {
  /** Its middle and size on the stage, already scaled for its slot. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly wide: number;
  readonly tall: number;
  readonly rotation: number;
  readonly shade?: readonly [number, number, number];
}

/** True when a picture can be copied: a plain drawing, neither filled with one colour, cut nor added to what is under it. */
export function canLay(img: Img): boolean {
  if (img.blendMode !== Phaser.BlendModes.NORMAL || img.tintFill || img.isCropped) return false;
  const { source } = img.frame;
  return !source.isRenderTexture && !source.isGLTexture && !!source.image && !img.mask;
}

export class StickerQuads {
  private readonly _pool: Quad[] = [];
  private readonly _maps = new Map<Phaser.Textures.TextureSource, Texture>();
  private readonly _tint = new Color();
  private _n = 0;

  constructor(private readonly _scene: Scene) {}

  begin(): void {
    this._n = 0;
  }

  /** Lays `img` (drawn with `frame`, its own unless a lit copy is given); call them farthest first. */
  lay(img: Img, at: Laid, frame: Phaser.Textures.Frame = img.frame): void {
    const q = this._pool[this._n] ?? this._make();
    q.renderOrder = ORDER.cover + this._n / 1000;
    this._n++;
    q.visible = true;
    q.position.set(at.x, at.y, at.z);
    q.scale.set(img.flipX ? -at.wide : at.wide, img.flipY ? -at.tall : at.tall, 1);
    q.rotation.z = -at.rotation;
    const m = q.material;
    const map = this._mapOf(frame.source);
    if (m.map !== map) {
      m.map = map;
      m.needsUpdate = m.map === null;
    }
    m.opacity = img.alpha;
    this._tint.setHex(img.isTinted ? img.tintTopLeft : 0xffffff);
    if (at.shade) this._tint.multiply(new Color(...at.shade));
    m.color.copy(this._tint);
    if (q.userData.frame === frame) return;
    q.userData.frame = frame;
    const uv = q.geometry.getAttribute('uv');
    const [w, h] = [frame.source.width, frame.source.height];
    for (let i = 0; i < 4; i++)
      uv.setXY(
        i,
        (frame.cutX + (i % 2) * frame.cutWidth) / w,
        (frame.cutY + (i < 2 ? 0 : 1) * frame.cutHeight) / h,
      );
    uv.needsUpdate = true;
  }

  end(): void {
    for (let i = this._n; i < this._pool.length; i++) {
      const q = this._pool[i];
      if (q) q.visible = false;
    }
  }

  private _mapOf(source: Phaser.Textures.TextureSource): Texture {
    let t = this._maps.get(source);
    if (!t) {
      t = new Texture(source.image as HTMLImageElement);
      t.colorSpace = SRGBColorSpace;
      t.flipY = false;
      t.needsUpdate = true;
      this._maps.set(source, t);
    }
    // A canvas painted again says so with a new stamp.
    const { stamp } = source as { stamp?: number };
    if (t.userData.stamp !== stamp) t.needsUpdate = true;
    t.userData.stamp = stamp;
    return t;
  }

  private _make(): Quad {
    const m = new MeshBasicMaterial({
      map: new Texture(),
      transparent: true,
      depthWrite: false,
      side: 2,
    });
    const q = new Mesh(new PlaneGeometry(1, 1), m);
    q.frustumCulled = false;
    this._scene.add(q);
    this._pool.push(q);
    return q;
  }

  destroy(): void {
    for (const q of this._pool) {
      this._scene.remove(q);
      q.geometry.dispose();
      q.material.dispose();
    }
    for (const t of this._maps.values()) t.dispose();
    this._pool.length = 0;
    this._maps.clear();
  }
}

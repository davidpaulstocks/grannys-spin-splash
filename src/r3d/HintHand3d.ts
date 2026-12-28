/** The painted teaching hand, shown over the 3D launcher: it is a picture of the game's, which the canvas above would otherwise cover. One textured card, unlit. */

import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Scene,
} from 'three';

import { MID } from './project';

/** What the card copies: the game's own picture, where it stands and how big. */
export interface HandPicture {
  readonly visible: boolean;
  readonly alpha: number;
  readonly x: number;
  readonly y: number;
  readonly originX: number;
  readonly originY: number;
  readonly displayWidth: number;
  readonly displayHeight: number;
  readonly texture: { getSourceImage(): unknown };
}

export class HintHand3d {
  private _card: Mesh<PlaneGeometry, MeshBasicMaterial> | null = null;

  constructor(private readonly _scene: Scene) {}

  /** Lays the card where the game's hand is; true while it shows. */
  show(h: HandPicture | null | undefined): boolean {
    const on = !!h?.visible;
    if (on && !this._card) this._make(h.texture.getSourceImage() as HTMLCanvasElement);
    if (!this._card) return false;
    this._card.visible = on;
    if (!h || !on) return false;
    this._card.material.opacity = h.alpha;
    this._card.scale.set(h.displayWidth, h.displayHeight, 1);
    this._card.position.set(
      h.x + (0.5 - h.originX) * h.displayWidth - MID.x,
      MID.y - h.y - (0.5 - h.originY) * h.displayHeight,
      0,
    );
    return true;
  }

  private _make(source: HTMLCanvasElement): void {
    const map = new CanvasTexture(source);
    map.colorSpace = SRGBColorSpace;
    // Drawn last and over everything, on the play plane where the game has it.
    const m = new MeshBasicMaterial({
      map,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this._card = new Mesh(new PlaneGeometry(1, 1), m);
    this._card.renderOrder = 10;
    this._card.frustumCulled = false;
    this._scene.add(this._card);
  }

  destroy(): void {
    if (!this._card) return;
    this._scene.remove(this._card);
    this._card.geometry.dispose();
    this._card.material.map?.dispose();
    this._card.material.dispose();
    this._card = null;
  }
}

/**
 * The next launcher, out in the garden: its picture on a wooden plaque on the fence, a peg lighting gold
 * for every part of its price. While it hangs there the plate on the glass steps aside and its coins fly
 * here. `NextLauncherBar` feeds it, so every price, purchase and hand-over goes on as it did.
 */

import type Phaser from 'phaser';

import { stageShown } from '../../../r3d/diorama/dioramaFlag';
import { rarityColour } from '../../../ui/gunRarity';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { launcherDef } from '../launchers/launcherDefs';
import { nextPictureKey } from '../shop/nextPicture';
import { POST } from './clarity.data';
import { putInWorld, takeFromWorld } from './inWorld';
import { PLAQUE_R, paintPlaque } from './propArt';
import { pegsLit } from './propRules';

export class PostPrize {
  private readonly _board: Phaser.GameObjects.Image;
  private _id: string | null = null;
  private _lit = -1;
  private _drawn: string | null = null;
  private _pop = 0;
  private _ms = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    this._board = _scene.add
      .image(0, 0, paintPlaque(_scene, 0, COLOUR.softSlate, null))
      .setDepth(POST.depth)
      .setVisible(false);
    putInWorld(this._board);
  }

  /** Its middle, px. */
  point(): { x: number; y: number } {
    const at = view.portrait ? POST.at.tall : POST.at.wide;
    return { x: view.left + view.width * at.x, y: view.top + view.height * at.y };
  }

  private get _r(): number {
    const share = view.portrait ? POST.r.tall : POST.r.wide;
    return Math.min(view.width, view.height) * share;
  }

  /** Each frame: the next launcher (null: every one is owned) and how much of its price is held. */
  show(id: string | null, share: number, dtMs: number): void {
    this._ms += dtMs;
    this._board.setVisible(id !== null);
    if (id === null) return;
    const lit = pegsLit(share);
    const key = nextPictureKey(this._scene, id);
    const pic = this._scene.textures.exists(key) ? key : null;
    if (id !== this._id || lit !== this._lit || pic !== this._drawn) {
      if (id !== this._id || lit > this._lit) this._pop = 1;
      this._id = id;
      this._lit = lit;
      this._drawn = pic;
      const def = launcherDef(id);
      paintPlaque(this._scene, lit, def ? rarityColour(def.rarity) : COLOUR.softSlate, pic);
    }
    this._pop = Math.max(0, this._pop - dtMs / POST.popMs);
    const full = share >= 1;
    const beat = full ? 0.06 * Math.sin(this._ms / 110) : 0;
    const s = (this._r / PLAQUE_R) * (1 + 0.14 * Math.sin(this._pop * Math.PI) + beat);
    const sway = Math.sin(this._ms / 1400) * 0.025;
    const { x, y } = this.point();
    this._board
      .setPosition(x, y)
      .setScale(s * BAKED_SCALE)
      .setRotation(sway);
  }

  /** The stage has gone: so has it. */
  hide(): void {
    this._board.setVisible(false);
  }

  destroy(): void {
    takeFromWorld(this._board);
    this._board.destroy();
  }
}

/** The one that hangs there now: null in the painted Garden, whose fence is elsewhere, or with the feature off, and then the plate on the glass does it, as before. */
export const postPrize = {
  made: null as PostPrize | null,
  get live(): PostPrize | null {
    const up = stageShown.still || stageShown.share > 0;
    if (!up) this.made?.hide();
    return up ? this.made : null;
  },
};

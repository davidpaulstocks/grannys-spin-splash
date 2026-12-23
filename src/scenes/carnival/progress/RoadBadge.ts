/**
 * One place on the road, as a round paper badge: the singer in colour once freed (a gold star on its
 * rim), the villain in colour for the world being played (a gold ring), and ahead of Granny the
 * villains as ink shadows, the next with a padlock. A milestone wears a gold record, the last place a
 * crown. The face is drawn when its picture arrives (a plain shadow stands in until then). Pure looks.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { WIN_ART, bakeWinArt } from '../win/winArt';
import { RAIL } from './progress.data';
import { ICON_PX, ROAD_ART, bakeFace, bakePlate, bakeRing, bakeRoadArt } from './progressArt';
import { faceFor } from './progressPictures';
import type { RoadStop, StopRole } from './progressRules';

/** The rim pictures' widths as shares of the badge, and the widths they are baked at. */
const PIP = {
  star: { share: 0.36, baked: 62 },
  padlock: { share: 0.42, baked: ICON_PX.padlock },
  record: { share: 0.5, baked: ICON_PX.record + 3 },
  crown: { share: 0.62, baked: ICON_PX.crown + 6 },
} as const;

export class RoadBadge {
  readonly box: Phaser.GameObjects.Container;
  private readonly _face: Phaser.GameObjects.Image;
  /** The colour face laid over the shadow, faded in when the place is revealed. */
  private _colour: Phaser.GameObjects.Image | null = null;
  private readonly _ring: Phaser.GameObjects.Image | null = null;
  private readonly _padlock: Phaser.GameObjects.Image | null = null;
  private _hasFace = false;
  private _role: StopRole;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly stop: RoadStop,
    private readonly _d: number,
  ) {
    bakeRoadArt(_scene);
    bakeWinArt(_scene);
    this._role = stop.role;
    this.box = _scene.add.container(0, 0);
    const d = _d;
    if (stop.role === 'current') {
      this._ring = _scene.add.image(0, 0, bakeRing(_scene, d)).setScale(BAKED_SCALE);
      this._ring.setTint(COLOUR.sunnyGold);
      this.box.add(this._ring);
    }
    this.box.add(_scene.add.image(0, 0, bakePlate(_scene, d)).setScale(BAKED_SCALE));
    this._face = _scene.add.image(0, 0, WIN_ART.mystery);
    this._fitStandIn();
    this.box.add(this._face);
    if (stop.role === 'done') this._pip(WIN_ART.star, d * 0.36, d * 0.34, PIP.star);
    if (stop.role === 'next')
      this._padlock = this._pip(ROAD_ART.padlock, d * 0.36, d * 0.34, PIP.padlock);
    if (stop.final) this._pip(ROAD_ART.crown, 0, -d * 0.56, PIP.crown);
    else if (stop.milestone) this._pip(ROAD_ART.record, d * 0.38, -d * 0.36, PIP.record);
    // The face is drawn later, one badge at a time (`tryFace`), so no single frame draws them all.
  }

  /** A small picture on the badge's rim, `p.share` of the badge wide. */
  private _pip(
    key: string,
    x: number,
    y: number,
    p: { readonly share: number; readonly baked: number },
  ): Phaser.GameObjects.Image {
    const img = this._scene.add
      .image(x, y, key)
      .setScale((BAKED_SCALE * this._d * p.share) / p.baked);
    this.box.add(img);
    return img;
  }

  private get _look(): 'colour' | 'shadow' {
    return this._role === 'done' || this._role === 'current' ? 'colour' : 'shadow';
  }

  private get _alpha(): number {
    if (this._role === 'later' || this._role === 'missed') return RAIL.laterAlpha;
    return this._role === 'next' ? RAIL.nextAlpha : 1;
  }

  /** The plain shadow that stands in while the face's picture is on its way. */
  private _fitStandIn(): void {
    const h = this._d * 0.56;
    this._face
      .setTexture(WIN_ART.mystery)
      .setScale((BAKED_SCALE * h) / 100)
      .setTint(COLOUR.ink)
      .setAlpha(this._alpha * 0.5);
  }

  /** Whether its face is drawn (or it needs none). */
  get hasFace(): boolean {
    return this._hasFace;
  }

  /** Draws the face if its picture has arrived; true once it has one. */
  tryFace(): boolean {
    if (this._hasFace) return true;
    const pic = faceFor(this.stop.index, this.stop.role);
    if (!pic) {
      this._hasFace = true;
      return true;
    }
    const px = this._d * RAIL.faceShare;
    const key = bakeFace(this._scene, pic.key, this._look, px);
    if (!key) return false;
    this._face.setTexture(key).setScale(BAKED_SCALE).clearTint().setAlpha(this._alpha);
    this._hasFace = true;
    return true;
  }

  /**
   * The place ahead becomes the one to play: the padlock pops off (it rises, swells and fades with
   * `k`) and the villain comes out of the shadow in colour. False while its picture is still missing.
   */
  reveal(k: number): boolean {
    if (k <= 0) return true;
    const pic = faceFor(this.stop.index, 'current');
    if (!this._colour && pic) {
      const key = bakeFace(this._scene, pic.key, 'colour', this._d * RAIL.faceShare);
      if (!key) return false;
      this._colour = this._scene.add.image(0, 0, key).setScale(BAKED_SCALE).setAlpha(0);
      this.box.add(this._colour);
    }
    this._colour?.setAlpha(Math.min(1, k * 1.4));
    this._face.setAlpha(this._alpha * (1 - k));
    if (this._padlock) {
      const s = this._padlock.getData('s0') ?? this._padlock.scaleX;
      this._padlock.setData('s0', s);
      this._padlock
        .setScale(s * (1 + k))
        .setAlpha(1 - k)
        .setY(this._d * 0.34 - k * this._d * 0.5);
    }
    return true;
  }

  /** The world's badge during the villain's fight: its ring turns Heat Orange and pulses; it rocks. */
  fight(on: boolean, tMs: number): void {
    const pulse = 1 + 0.08 * Math.sin(tMs / 130);
    this._ring?.setTint(on ? COLOUR.heatOrange : COLOUR.sunnyGold).setAlpha(on ? 1 : 0.9);
    this.box.setRotation(on ? Math.sin(tMs / 160) * 0.08 : 0);
    if (this._ring)
      this._ring.setScale(BAKED_SCALE * (on ? pulse : 1 + 0.03 * Math.sin(tMs / 400)));
  }

  setPosition(x: number, y: number): this {
    this.box.setPosition(x, y);
    return this;
  }

  destroy(): void {
    this.box.destroy();
  }
}

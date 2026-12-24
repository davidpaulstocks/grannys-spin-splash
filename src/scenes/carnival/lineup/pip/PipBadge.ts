/**
 * What the Line-Up badge looks like (the owner, 2026-12-24, on the old card icon: "I don't know what
 * this little icon is... it looks cheap and crap"): the launcher Granny is holding, painted, on a cream
 * face in a gold rim with a navy outline and a soft shadow, two collectible cards fanned behind it to
 * say "your collection", a gold ring that fills round it while it is held, and, for a while after a new
 * launcher is put in her hands, a twinkling gold sparkle and a breathing halo. The picture is the one
 * `launchers/art/launcherLook.ts` chooses (never the old art once new art exists); until it is loaded
 * the face shows three fanned cards with a gold star. Every shape is baked (`pipArt.ts`); nothing is
 * drawn per frame. No words.
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../../../../entities/gun/gunArtLoader';
import { BAKED_SCALE, textureIsLive } from '../../../../utils/bake';
import {
  launcherPictureKey,
  launcherPictureWanted,
  wearsNewArt,
} from '../../launchers/art/launcherLook';
import { artIdOf } from '../../launchers/catalogRules';
import { FACE, HALO_MS, HOLD_SWELL, PULSE_MS, PULSE_SCALE, RING, TWINKLE_MS } from './pip.data';
import { PIP_KEY, bakePipArt } from './pipArt';
import { badgeScale, pictureScale, ringLit } from './pipRules';

/** Baked pictures are shown at this scale (they are made at the canvas's density). */
const B = BAKED_SCALE;

export class PipBadge {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _halo: Phaser.GameObjects.Image;
  private readonly _stack: Phaser.GameObjects.Image;
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _segs: Phaser.GameObjects.Image[] = [];
  private readonly _sparkle: Phaser.GameObjects.Image;
  private _id: string | null = null;
  /** The picture still to show (not loaded yet, or the id changed). */
  private _waiting = false;
  private readonly _asked = new Set<string>();
  private _scale = 1;
  private _swell = 0;
  private readonly _pulse = { s: 1 };
  private _lit = -1;
  private _new = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
  ) {
    bakePipArt(_scene);
    const img = (key: string): Phaser.GameObjects.Image => _scene.add.image(0, 0, key).setScale(B);
    this._halo = img(PIP_KEY.halo).setVisible(false);
    this._stack = img(PIP_KEY.stack);
    this._pic = _scene.add.image(0, 0, PIP_KEY.stack).setVisible(false);
    this._track = img(PIP_KEY.track).setVisible(false);
    for (let i = 0; i < RING.segments; i++)
      this._segs.push(
        img(PIP_KEY.segment)
          .setRotation((i / RING.segments) * Math.PI * 2)
          .setVisible(false),
      );
    this._sparkle = img(PIP_KEY.sparkle)
      .setPosition(FACE * 0.36, -FACE * 0.36)
      .setVisible(false);
    this._box = _scene.add
      .container(0, 0, [
        this._halo,
        img(PIP_KEY.base),
        this._stack,
        this._pic,
        img(PIP_KEY.gloss),
        this._track,
        ...this._segs,
        this._sparkle,
      ])
      .setDepth(depth);
  }

  /** The launcher in her hands: its picture goes on the face (the stand-in until it is loaded). */
  setHeld(id: string | null): void {
    if (id === this._id) return;
    this._id = id;
    this._waiting = true;
  }

  /** Places the badge at (`x`, `y`) with a face `face` px across; hidden when `visible` is false. */
  place(x: number, y: number, face: number, visible: boolean): void {
    this._scale = badgeScale(face);
    this._box
      .setPosition(x, y)
      .setVisible(visible)
      .setScale(this._scale * (1 + this._swell) * this._pulse.s);
    if (!visible) return;
    if (this._pic.visible && !textureIsLive(this._scene, this._pic.texture.key)) this._waiting = true;
    if (this._waiting) this._showPicture();
  }

  /** The hold's progress, 0 to 1: the ring fills clockwise from the top and the badge swells a little. */
  setProgress(k: number): void {
    this._swell = HOLD_SWELL * k;
    this._track.setVisible(k > 0);
    const lit = ringLit(k);
    if (lit === this._lit) return;
    this._lit = lit;
    this._segs.forEach((s, i) => s.setVisible(i < lit));
  }

  /** The "new launcher" sparkle and halo, on or off. */
  setNew(on: boolean): void {
    if (on === this._new) return;
    this._new = on;
    const tw = this._scene.tweens;
    tw.killTweensOf([this._sparkle, this._halo]);
    this._sparkle.setVisible(on).setScale(B).setAngle(0).setAlpha(1);
    this._halo.setVisible(on).setScale(B).setAlpha(0.4);
    if (!on) return;
    tw.add({
      targets: this._sparkle,
      scale: B * 1.35,
      angle: 45,
      alpha: 0.75,
      duration: TWINKLE_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    tw.add({
      targets: this._halo,
      scale: B * 1.12,
      alpha: 1,
      duration: HALO_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** A swell and back (an old launcher has landed in the collection). */
  pulse(): void {
    this._scene.tweens.killTweensOf(this._pulse);
    this._pulse.s = 1;
    this._scene.tweens.add({
      targets: this._pulse,
      s: PULSE_SCALE,
      duration: PULSE_MS / 2,
      yoyo: true,
      ease: 'Quad.Out',
    });
  }

  /** The badge's centre. */
  point(): { x: number; y: number } {
    return { x: this._box.x, y: this._box.y };
  }

  /** The launcher's picture once it is in; else the stand-in, and the picture is fetched (once). */
  private _showPicture(): void {
    const id = this._id;
    const s = this._scene;
    const key = id ? launcherPictureKey(id, 'card', (k) => textureIsLive(s, k)) : null;
    if (id && key) {
      this._pic.setTexture(key);
      this._pic.setScale(pictureScale(this._pic.width, this._pic.height, wearsNewArt(id)));
      this._pic.setVisible(true);
      this._stack.setVisible(false);
      this._waiting = false;
      return;
    }
    this._pic.setVisible(false);
    this._stack.setVisible(true);
    if (!id) {
      this._waiting = false;
      return;
    }
    const want = launcherPictureWanted(id, 'card');
    if (this._asked.has(want.key)) return;
    this._asked.add(want.key);
    if (!wearsNewArt(id)) return fetchGunArt(s, [artIdOf(id)]);
    s.load.image(want.key, want.path);
    if (!s.load.isLoading()) s.load.start();
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._sparkle, this._halo, this._pulse]);
    this._box.destroy();
  }
}

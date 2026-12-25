/**
 * The two cards: the whole left and right halves of the screen are the tap zones, each card is the
 * launcher's own painted picture over a soft panel, with its name. Drawn in code over a dim wash;
 * nothing here animates every frame except the rise (a tween), so light mode gets no heavier.
 */

import type Phaser from 'phaser';

import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { launcherDef } from '../launchers/launcherDefs';
import { nextPictureKey } from '../shop/nextPicture';
import { PICK } from './pick.data';
import { cardBox, type Side } from './pickRules';

export class PickCards {
  private readonly _root: Phaser.GameObjects.Container;
  /** A press on a half: its pointer id (to claim) and side. */
  onPress: ((side: Side, pointerId: number) => void) | null = null;
  private _bar: Phaser.GameObjects.Rectangle | null = null;
  onRelease: ((pointerId: number) => void) | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    ids: readonly [string, string],
  ) {
    const left = view.left;
    const w = view.width;
    const midX = left + w / 2;
    const cy = view.centreY;
    this._root = _scene.add.container(0, 0).setDepth(PICK.depth);
    const wash = _scene.add.rectangle(left + w / 2, cy, w, view.height, COLOUR.ink, 0.5);
    this._root.add(wash);
    this._half(left, midX, ids[0], 'left');
    this._half(midX, left + w, ids[1], 'right');
    this._cue(left, w);
    this._root.setAlpha(0);
    _scene.tweens.add({ targets: this._root, alpha: 1, duration: PICK.riseMs, ease: 'Quad.Out' });
  }

  /** A tiny "TAP ONE" over the cards and a thin bar under them that drains toward the automatic pick. */
  private _cue(left: number, w: number): void {
    const s = this._scene;
    const cx = left + w / 2;
    const cy = view.centreY;
    const box = cardBox(view.portrait, w / 2);
    const half = (box + 110) / 2;
    const text = s.add
      .text(cx, cy - half - 14, PICK.cueText, textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink))
      .setOrigin(0.5, 1);
    const barW = Math.min(PICK.timerW, w * 0.7);
    const y = cy + half + PICK.timerGap;
    const back = s.add.rectangle(cx, y, barW, PICK.timerH, COLOUR.ink, 0.6);
    this._bar = s.add.rectangle(cx - barW / 2, y, barW, PICK.timerH, COLOUR.sunnyGold, 1).setOrigin(0, 0.5);
    this._root.add([text, back, this._bar]);
  }

  /** The timer bar shows `share` (0 to 1) of the wait left. */
  setLeft(share: number): void {
    this._bar?.setScale(Math.max(0, Math.min(1, share)), 1);
  }

  private _half(x0: number, x1: number, id: string, side: Side): void {
    const s = this._scene;
    const cx = (x0 + x1) / 2;
    const cy = view.centreY;
    const box = cardBox(view.portrait, x1 - x0);
    const panel = s.add.rectangle(cx, cy, box + 40, box + 110, COLOUR.cloud, 0.92);
    panel.setStrokeStyle(6, COLOUR.sunnyGold);
    const key = nextPictureKey(s, id);
    const pic = s.add.image(cx, cy - 20, key);
    pic.setScale(box / Math.max(1, pic.width, pic.height));
    const name = s.add
      .text(
        cx,
        cy + box / 2 + 10,
        launcherDef(id)?.name ?? '',
        textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5, 0);
    name.setWordWrapWidth(box + 30);
    const zone = s.add.zone((x0 + x1) / 2, cy, x1 - x0, view.height).setInteractive();
    zone.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPress?.(side, p.id));
    zone.on('pointerup', (p: Phaser.Input.Pointer) => this.onRelease?.(p.id));
    this._root.add([panel, pic, name, zone]);
    // A picture still being fetched is swapped in as it lands (the stand-in until then).
    s.load.once('complete', () => {
      if (pic.scene && s.textures.exists(nextPictureKey(s, id))) {
        pic.setTexture(nextPictureKey(s, id));
        pic.setScale(box / Math.max(1, pic.width, pic.height));
      }
    });
  }

  /** The cards leave (a short fade), then are destroyed; `done` runs when they are gone. */
  leave(done: () => void): void {
    const s = this._scene;
    s.tweens.add({
      targets: this._root,
      alpha: 0,
      duration: PICK.leaveMs,
      onComplete: () => {
        this._root.destroy();
        done();
      },
    });
  }

  destroy(): void {
    this._root.destroy();
  }
}

/**
 * The wordless "something is coming" cue: a small dark disc at the top right, under the HUD's rows,
 * holding the coming event's icon (a party hat for the conga, a rainbow for the rain) inside a ring of
 * lights that light up one by one over the last few seconds; the icon breathes faster as it fills, and
 * when the ring is full it pops. Baked pictures only; hidden while play is blocked.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { CUE } from './surprise.data';
import { SURPRISE_ART } from './surpriseArt';
import type { SurpriseKind } from './surpriseRules';
import { cueDone, cueStart } from './surpriseSound';

type Img = Phaser.GameObjects.Image;

const LIT = 0xffc93c;
const DIM = 0x6b6f8c;

export class CountdownCue {
  private readonly _disc: Img;
  private readonly _icon: Img;
  private readonly _beads: Img[] = [];
  private _kind: SurpriseKind | null = null;
  private _ms = 0;
  private _lit = -1;
  /** The start sound has played for the cue now coming (not again if play blocks it a moment). */
  private _sounded: SurpriseKind | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    const d = CUE.depth;
    this._disc = _scene.add.image(0, 0, SURPRISE_ART.disc).setDepth(d).setVisible(false);
    this._icon = _scene.add
      .image(0, 0, SURPRISE_ART.hat)
      .setDepth(d + 0.2)
      .setVisible(false);
    const n = lightFx() ? CUE.beads[1] : CUE.beads[0];
    for (let i = 0; i < n; i++)
      this._beads.push(
        _scene.add
          .image(0, 0, SURPRISE_ART.bead)
          .setDepth(d + 0.1)
          .setScale(0.62)
          .setVisible(false),
      );
  }

  /** The kind on show, or null. */
  get showing(): SurpriseKind | null {
    return this._kind;
  }

  private _at(): { x: number; y: number; k: number } {
    const at = view.portrait ? CUE.portrait : CUE.landscape;
    return { x: view.right - at.fromRightPx, y: view.top + at.fromTopPx, k: at.scale };
  }

  /** Shows the cue for `kind` at fill `fill` (0 to 1). */
  show(kind: SurpriseKind, fill: number, dt: number): void {
    const { x, y, k } = this._at();
    if (this._kind !== kind) {
      this._kind = kind;
      this._lit = -1;
      this._icon
        .setTexture(kind === 'conga' ? SURPRISE_ART.hat : SURPRISE_ART.rainbowIcon)
        .setDisplaySize(kind === 'conga' ? 40 : 50, kind === 'conga' ? 40 : 34);
      this._scene.tweens.killTweensOf([this._disc, this._icon]);
      this._disc.setPosition(x, y).setScale(0).setAlpha(1).setVisible(true);
      this._scene.tweens.add({
        targets: this._disc,
        scale: 0.8 * k,
        duration: 260,
        ease: 'Back.Out',
      });
      this._icon.setVisible(true).setAlpha(1);
      this._beads.forEach((b) => b.setVisible(true).setAlpha(1));
      if (this._sounded !== kind) cueStart(kind);
      this._sounded = kind;
    }
    this._ms += dt;
    const n = this._beads.length;
    const lit = Math.floor(fill * n);
    this._beads.forEach((b, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      b.setPosition(x + Math.cos(a) * CUE.radiusPx * k, y + Math.sin(a) * CUE.radiusPx * k);
      b.setTint(i < lit ? LIT : DIM).setScale((i < lit ? 0.7 : 0.5) * k);
    });
    if (lit > this._lit && lit > 0) {
      const b = this._beads[lit - 1];
      if (b) {
        b.setScale(1.1 * k);
        this._scene.tweens.add({ targets: b, scale: 0.7 * k, duration: 180 });
      }
    }
    this._lit = lit;
    // The icon bobs, faster as the ring fills.
    const rate = 260 - 160 * fill;
    const s = 1 + Math.sin(this._ms / rate) * (0.06 + 0.08 * fill);
    const base = (this._kind === 'conga' ? 40 : 50) * k;
    this._icon
      .setPosition(x, y + Math.sin(this._ms / (rate * 1.3)) * 2)
      .setScale((s * base) / (this._kind === 'conga' ? 64 : 72));
  }

  /** The event has come: the ring pops away. */
  pop(): void {
    if (!this._kind) return;
    cueDone();
    this._sounded = null;
    const all = [this._disc, this._icon, ...this._beads];
    this._scene.tweens.add({
      targets: all,
      alpha: 0,
      scale: '*=1.6',
      duration: 260,
      ease: 'Quad.Out',
      onComplete: () => all.forEach((o) => o.setVisible(false)),
    });
    this._kind = null;
  }

  /** Hidden at once (play blocked, or the event was called off). */
  hide(): void {
    if (!this._kind) return;
    const all = [this._disc, this._icon, ...this._beads];
    this._scene.tweens.killTweensOf(all);
    all.forEach((o) => o.setVisible(false));
    this._kind = null;
  }

  destroy(): void {
    const all = [this._disc, this._icon, ...this._beads];
    this._scene.tweens.killTweensOf(all);
    all.forEach((o) => o.destroy());
  }
}

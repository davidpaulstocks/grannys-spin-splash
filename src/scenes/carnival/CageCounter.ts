/** Three padlock pips under the small cage: gold and shut, the next one pulsing, broken ones open with a tick. Wordless "N left". */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { pipStates, type PipState } from './cageLayout';

const KEYS: Record<PipState, string> = { open: 'cc-open', next: 'cc-next', shut: 'cc-shut' };
const SIZE = 34;
const GAP = 40;
const DEPTH = 46;
const BELOW_PX = 22;

function bakeAll(scene: Phaser.Scene): void {
  const body = (g: Phaser.GameObjects.Graphics, fill: number, lift: number): void => {
    g.lineStyle(5, COLOUR.ink, 1)
      .strokeRoundedRect(-13, -4, 26, 20, 5)
      .strokeRoundedRect(-8, -18 - lift, 16, 18, 8);
    g.fillStyle(fill, 1).fillRoundedRect(-13, -4, 26, 20, 5);
  };
  bakeGraphics(scene, KEYS.shut, 24, (g) => body(g, COLOUR.sunnyGold, 0));
  bakeGraphics(scene, KEYS.next, 24, (g) => {
    body(g, 0xffe27a, 0);
    g.lineStyle(3, 0xffffff, 1).strokeCircle(0, 4, 23);
  });
  bakeGraphics(scene, KEYS.open, 24, (g) => {
    body(g, 0x8fd9a8, 8);
    g.lineStyle(4, COLOUR.ink, 1)
      .beginPath()
      .moveTo(-6, 6)
      .lineTo(-1, 11)
      .lineTo(7, 1)
      .strokePath();
  });
}

export class CageCounter {
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private _last = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeAll(_scene);
    for (let i = 0; i < 3; i++)
      this._pips.push(
        _scene.add.image(0, 0, KEYS.shut).setScale(BAKED_SCALE).setDepth(DEPTH).setVisible(false),
      );
  }

  /** One frame: centred at `x`, `bottom` the cage's lowest edge; `show` false hides it. */
  update(x: number, bottom: number, broken: number, ageS: number, show: boolean): void {
    const st = pipStates(broken);
    st.forEach((s, i) => {
      const img = this._pips[i];
      if (!img) return;
      const pulse = s === 'next' ? 1 + 0.12 * Math.sin(ageS * 7) : 1;
      img
        .setVisible(show)
        .setTexture(KEYS[s])
        .setPosition(x + (i - 1) * GAP, bottom + BELOW_PX)
        .setScale(BAKED_SCALE * (SIZE / 34) * pulse);
    });
    if (broken > this._last) {
      const img = this._pips[broken - 1];
      if (img)
        this._scene.tweens.add({ targets: img, scale: img.scale * 1.7, duration: 160, yoyo: true });
    }
    this._last = broken;
  }

  reset(): void {
    this._last = 0;
  }

  destroy(): void {
    for (const p of this._pips) p.destroy();
  }
}

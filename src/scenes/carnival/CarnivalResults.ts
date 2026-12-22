/** The results beat after a round the boss got away from: "So close!", the gold, and it carries on by itself. */

import Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { ART } from './carnivalArt';
import { RESULTS_HOLD_MS } from './carnival.data';
import { resultsWord } from './carnivalRules';

const DEPTH = 90;
const BAR_W = 300;
/** The beat waits for the banner ("It got away!") to be read before it covers the stage, ms. */
const SHOW_AFTER_MS = 1100;

export class CarnivalResults {
  private readonly _items: Phaser.GameObjects.GameObject[] = [];
  private readonly _title: Phaser.GameObjects.Text;
  private readonly _gold: Phaser.GameObjects.Text;
  private readonly _sub: Phaser.GameObjects.Text;
  private readonly _bar: Phaser.GameObjects.Image;
  private _left = 0;
  private _wait = 0;
  active = false;

  constructor(scene: Phaser.Scene) {
    const back = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setAlpha(0.55)
      .setDepth(DEPTH);
    this._title = scene.add
      .text(view.centreX, view.centreY - 110, '', textStyle('displayXL', '#FFC93C', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    this._gold = scene.add
      .text(view.centreX, view.centreY - 20, '', textStyle('displayL', '#F5F2E8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    this._sub = scene.add
      .text(view.centreX, view.centreY + 50, '', textStyle('displayM', '#7FD9A8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1);
    this._bar = scene.add
      .image(view.centreX - BAR_W / 2, view.centreY + 120, ART.dim)
      .setOrigin(0, 0.5)
      .setTint(COLOUR.sunnyGold)
      .setDepth(DEPTH + 1);
    this._items.push(back, this._title, this._gold, this._sub, this._bar);
    this.hide();
  }

  /** Shows the beat for a round that won `gold`. */
  show(gold: number, beatBoss: boolean, best: number): void {
    this.active = true;
    this._left = RESULTS_HOLD_MS;
    this._wait = SHOW_AFTER_MS;
    this._title.setText(beatBoss ? resultsWord(gold) : 'So close!');
    // The gold the counter really kept this round (what thieves and missiles took is off it).
    this._gold.setText(gold > 0 ? `+${gold.toLocaleString('en-US')}` : '');
    this._sub.setText(beatBoss ? 'Best round: ' + best.toLocaleString('en-US') : '');
  }

  hide(): void {
    this.active = false;
    for (const i of this._items) (i as Phaser.GameObjects.Image).setVisible(false);
  }

  /** Returns true on the frame the beat is over. */
  update(dtMs: number): boolean {
    if (!this.active) return false;
    if (this._wait > 0) {
      this._wait -= dtMs;
      if (this._wait <= 0)
        for (const i of this._items) (i as Phaser.GameObjects.Image).setVisible(true);
      return false;
    }
    this._left -= dtMs;
    this._bar.setDisplaySize(Math.max(1, BAR_W * Math.max(0, this._left / RESULTS_HOLD_MS)), 12);
    return this._left <= 0;
  }

  destroy(): void {
    for (const i of this._items) i.destroy();
  }
}

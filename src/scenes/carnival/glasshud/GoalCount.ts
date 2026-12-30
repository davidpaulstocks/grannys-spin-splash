/** The goal bar's counter: "7" big with a small "/12" on a pill of glass, or the old "7 / 12" when glass is off. */

import type Phaser from 'phaser';

import { GlassPill } from '../../../ui/glass/GlassPill';
import { glassOn } from '../../../ui/glass/glassOn';
import { setTextOnce } from '../../../utils/textOnce';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { COUNT_GLASS as C } from './glassHud.data';

export class GoalCount {
  /** What the bar's container holds. */
  readonly root: Phaser.GameObjects.Text | Phaser.GameObjects.Container;
  private readonly _pill: GlassPill | null = null;
  private readonly _text: Phaser.GameObjects.Text | null = null;

  /** Its top-middle at (x, y) in the bar's own px. */
  constructor(scene: Phaser.Scene, x: number, y: number, px: number) {
    if (glassOn()) {
      const k = view.portrait ? 'portrait' : 'landscape';
      this._pill = new GlassPill(scene, { px: C.px[k], h: C.h[k], dot: false, roll: true });
      this.root = this._pill.root.setPosition(x, y + C.dropPx + C.h[k] / 2);
      return;
    }
    this._text = scene.add
      .text(x, y, '', {
        ...textStyle('bodyM', '#F5F2E8', '#1F2138'),
        fontSize: `${px}px`,
        fontStyle: '700',
      })
      .setOrigin(0.5, 0);
    this.root = this._text;
  }

  /** `goal` 0 hides it (the first picture lesson has no count). */
  set(hits: number, goal: number): void {
    if (this._text) return void setTextOnce(this._text, goal > 0 ? `${hits} / ${goal}` : '');
    this.root.setVisible(goal > 0);
    if (goal > 0) this._pill?.set(String(hits), `/${goal}`);
  }

  update(dtMs: number): void {
    this._pill?.update(dtMs);
  }
}

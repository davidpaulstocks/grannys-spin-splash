/**
 * The ladder in sight (docs/LAST_CHANCE_PLAN_2027-01-01.md, change 5): this world's number in a gold disc and the next
 * three worlds as locked pips, under the hearts and the gold. The next blaster is already at the goal bar's end
 * (`BarEnd.ts`). One baked picture and one number; it comes and goes with the bar, so never over a fight or a win.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { featureOn } from '../../../systems/featureSwitch';
import { JOURNEY } from '../progress/progressRules';
import { heartsRect } from '../hud/hudLayout';
import { HUD } from '../hud/hud.data';
import { worldNumber } from '../jeopardy/jeopardyRules';
import { pipsAhead } from './worldPipsRules';

/** The kill switch (`?pips=0` where test links work). */
const PIPS_ON = true;
const PIP = { nowR: 15, lockR: 10, step: 27, belowHearts: 62, rim: 3, depth: 70 } as const;

export class WorldPips {
  private readonly _parts: (Phaser.GameObjects.Image | Phaser.GameObjects.Text)[] = [];

  constructor(scene: Phaser.Scene, placeId: string) {
    if (!featureOn('pips', PIPS_ON)) return;
    const n = worldNumber(placeId);
    const ahead = pipsAhead(n, JOURNEY);
    const half = PIP.nowR + (ahead * PIP.step) / 2 + PIP.rim;
    const x0 = -half + PIP.nowR + PIP.rim;
    const key = `world_pips_${ahead}`;
    bakeGraphicsRect(scene, key, half, PIP.nowR + PIP.rim, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(x0, 0, PIP.nowR + PIP.rim);
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x0, 0, PIP.nowR);
      for (let i = 1; i <= ahead; i++) {
        const x = x0 + 4 + i * PIP.step;
        g.fillStyle(COLOUR.ink, 1).fillCircle(x, 0, PIP.lockR + PIP.rim);
        g.fillStyle(COLOUR.softSlate, 1).fillCircle(x, 0, PIP.lockR);
        g.lineStyle(2.5, COLOUR.cloud, 1).strokeCircle(x, -2.5, 3.2);
        g.fillStyle(COLOUR.cloud, 1).fillRect(x - 5, -2, 10, 7.5);
      }
    });
    const row = heartsRect(view, HUD.hearts.shown);
    const x = row.x + row.w - half;
    const y = row.y + row.h + PIP.belowHearts;
    const num = scene.add
      .text(x + x0, y, String(n), textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(PIP.depth + 1);
    this._parts.push(scene.add.image(x, y, key).setScale(BAKED_SCALE).setDepth(PIP.depth), num);
    this.show(0);
  }

  show(alpha: number): void {
    for (const o of this._parts) o.setVisible(alpha > 0.02).setAlpha(alpha);
  }

  destroy(): void {
    for (const o of this._parts) o.destroy();
  }
}

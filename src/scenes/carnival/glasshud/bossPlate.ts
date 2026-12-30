/**
 * The glass behind the villain's name and his hearts. The hearts are `bosshit/BossHearts.ts`'s own and are not
 * touched: this only stands behind them. One plate a scene, made the first time a villain is up.
 */

import Phaser from 'phaser';

import { GlassPlate, type Box } from '../../../ui/glass/GlassPlate';
import { glassOn } from '../../../ui/glass/glassOn';
import { view } from '../../../utils/view';
import type { BossBarLayout } from '../bossBarRules';
import { bossHeartsOn } from '../bosshit/bossHitRuntime';
import { heartsThatFit } from '../bosshit/bossHitRules';
import { BOSSHEARTS } from '../bosshit/bosshit.data';
import { bossReadOn } from '../bossread/bossReadOn';
import { READ_HEARTS } from '../bossread/bossread.data';
import { BOSS_GLASS as B } from './glassHud.data';

const PLATES = new WeakMap<Phaser.Scene, GlassPlate>();

/** The box round the name and the row of hearts (or the bar, when the hearts are off). */
function boxOf(l: BossBarLayout, nameW: number): Box {
  const side = view.portrait ? 'portrait' : 'landscape';
  const look = bossReadOn() ? READ_HEARTS : BOSSHEARTS;
  const size = look.sizePx[side];
  const row = bossHeartsOn()
    ? look.badgePx + heartsThatFit(l.width, size) * (size + look.gapPx)
    : l.width;
  const drop = bossReadOn() ? READ_HEARTS.dropPx[side] : 0;
  const left = Math.min(l.cx - row / 2, l.nameX - nameW / 2) - B.padX;
  const right = Math.max(l.cx + row / 2, l.nameX + nameW / 2) + B.padX;
  const half = Math.max(size, look.badgePx) / 2;
  const top = Math.min(l.nameTop, l.barY + drop - half) - B.padY;
  const bottom = Math.max(l.nameTop + l.nameH, l.barY + drop + half) + B.padY;
  return { x: left, y: top, w: right - left, h: bottom - top };
}

/** The villain's `name` stands at `l`; null takes the glass away. */
export function bossPlate(name: Phaser.GameObjects.Text, l: BossBarLayout | null): void {
  if (!glassOn()) return;
  const scene = name.scene;
  let plate = PLATES.get(scene);
  if (!l) {
    plate?.setVisible(false);
    return;
  }
  if (!plate) {
    plate = new GlassPlate(scene, B.depth);
    PLATES.set(scene, plate);
    name.setStroke('#1F2138', B.nameStrokePx);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => PLATES.delete(scene));
  }
  plate.cover(boxOf(l, name.displayWidth)).setVisible(true).setAlpha(name.alpha);
}

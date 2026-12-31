/** "x2" on a coin beside the coin counter for as long as a golden world lasts (it was on the world's card as it was won). */

import { coinLoaded, coinTextureKey } from '../../../../ui/coinArt';
import { COLOUR_HEX } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import { view } from '../../../../utils/view';
import { LIVES_GLASS } from '../../glasshud/glassHud.data';
import { heartSlots, heartsRect } from '../../hud/hudLayout';
import { activeJeopardy } from '../../jeopardy/jeopardyRuntime';
import type { WinHost } from '../../win/winHost';
import { rewardOn } from '../rewardSwitch';
import { bakeGoldCoin } from './revealArt';

const DEPTH = 69;
const D = 46;

/** Pinned like a sticker on the lower left corner of the plate that holds the hearts and the coins. */
function corner(): { x: number; y: number } {
  const k = view.portrait ? 'portrait' : 'landscape';
  const lives = activeJeopardy()?.health;
  const row = heartsRect(view, lives ? heartSlots(lives.hearts, lives.max) : 1);
  return { x: row.x, y: row.y + row.h + LIVES_GLASS.rowH[k] + LIVES_GLASS.padBottom };
}

export function attachGoldBadge(host: WinHost, times: number): void {
  if (!rewardOn()) return;
  const { scene } = host;
  const key = coinLoaded(scene, 'coin') ? coinTextureKey('coin') : bakeGoldCoin(scene);
  const coin = scene.add.image(0, 0, key);
  coin.setScale(D / Math.max(1, coin.height));
  const style = {
    ...textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    fontSize: '26px',
    strokeThickness: 5,
  };
  const text = scene.add.text(0, 0, `x${times}`, style).setOrigin(0.5);
  const box = scene.add.container(0, 0, [coin, text]).setDepth(DEPTH);
  const place = (now: number): void => {
    const at = corner();
    box
      .setPosition(at.x, at.y)
      .setVisible(!!host.hud())
      .setScale(1 + 0.05 * Math.sin(now / 260));
  };
  scene.events.on('update', place);
  scene.events.once('shutdown', () => scene.events.off('update', place));
}

/** "x2" on a coin beside the coin counter for as long as a golden world lasts (it was on the world's card as it was won). */

import { coinLoaded, coinTextureKey } from '../../../../ui/coinArt';
import { COLOUR_HEX } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import type { WinHost } from '../../win/winHost';
import { rewardOn } from '../rewardSwitch';
import { bakeGoldCoin } from './revealArt';

const DEPTH = 69;
const D = 46;
/** From the counter's middle. */
const AT = { x: 0, y: 46 } as const;

export function attachGoldBadge(host: WinHost, times: number): void {
  if (!rewardOn()) return;
  const { scene } = host;
  const key = coinLoaded(scene, 'coin') ? coinTextureKey('coin') : bakeGoldCoin(scene);
  const coin = scene.add.image(0, 0, key);
  coin.setScale(D / Math.max(1, coin.height));
  const style = { ...textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink), fontSize: '26px', strokeThickness: 5 };
  const text = scene.add.text(0, 0, `x${times}`, style).setOrigin(0.5);
  const box = scene.add.container(0, 0, [coin, text]).setDepth(DEPTH);
  const place = (now: number): void => {
    const at = host.hud()?.counterPoint;
    box.setVisible(!!at);
    if (at) box.setPosition(at.x + AT.x, at.y + AT.y).setScale(1 + 0.05 * Math.sin(now / 260));
  };
  scene.events.on('update', place);
  scene.events.once('shutdown', () => scene.events.off('update', place));
}

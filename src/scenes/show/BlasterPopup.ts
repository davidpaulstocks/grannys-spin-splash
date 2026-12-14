/**
 * The big moment at the end of a show when the bank can pay for the next blaster (owner, 2026-12-14:
 * "easy to miss the new gun unlock between levels. Make it a big reveal pop up moment with one
 * click buy"): the screen dims, rays turn behind the blaster's picture, a NEW flag and its name
 * land, and one big gold coin-and-price button buys it (the reveal film then plays). A small cross
 * puts it away; the end card still offers it.
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import type { NextReward } from '../../systems/Rewards';
import { createButton } from '../../ui/Button';
import { buyGunWithReveal } from '../../ui/gunPurchase';
import { addRewardPicture } from '../../ui/RewardParts';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';

const DEPTH = 700;
const DIM_ALPHA = 0.7;
const RAY_COUNT = 12;
const RAY_LENGTH = 520;
const PICTURE = { width: 520, height: 230, lift: 70 } as const;
const BUY_DROP = 215;
const CLOSE = { size: 96, margin: 24 } as const;

/** Shows the popup; `onDone(bought)` runs once it is gone (after the reveal film when bought). Returns what to destroy. */
export function showBlasterPopup(
  scene: Phaser.Scene,
  reward: NextReward,
  onDone: (bought: boolean) => void,
): Phaser.GameObjects.GameObject[] {
  const cx = (view.left + view.right) / 2;
  const cy = (view.top + view.bottom) / 2;
  const made: Phaser.GameObjects.GameObject[] = [];
  const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
    made.push(o);
    return o;
  };
  add(
    scene.add
      .rectangle(
        COVER_LEFT + COVER_WIDTH / 2,
        COVER_TOP + COVER_HEIGHT / 2,
        COVER_WIDTH,
        COVER_HEIGHT,
        COLOUR.ink,
        DIM_ALPHA,
      )
      .setDepth(DEPTH)
      .setInteractive(),
  );
  const rays = add(scene.add.graphics({ x: cx, y: cy - PICTURE.lift }).setDepth(DEPTH + 1));
  rays.fillStyle(COLOUR.sunnyGold, 0.2);
  for (let i = 0; i < RAY_COUNT; i++) {
    const a = (i / RAY_COUNT) * Math.PI * 2;
    const w = Math.PI / RAY_COUNT / 1.6;
    rays.fillTriangle(
      0,
      0,
      Math.cos(a - w) * RAY_LENGTH,
      Math.sin(a - w) * RAY_LENGTH,
      Math.cos(a + w) * RAY_LENGTH,
      Math.sin(a + w) * RAY_LENGTH,
    );
  }
  scene.tweens.add({ targets: rays, angle: 360, duration: 14000, repeat: -1 });
  const name = GUN_DEFS.find((g) => g.id === reward.id)?.name ?? '';
  const flag = add(
    scene.add
      .text(
        cx,
        cy - PICTURE.lift - PICTURE.height / 2 - 70,
        'NEW!',
        textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(DEPTH + 3),
  );
  const title = add(
    scene.add
      .text(
        cx,
        cy - PICTURE.lift + PICTURE.height / 2 + 12,
        name,
        textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(DEPTH + 3),
  );
  const place = (): void => {
    const pic = addRewardPicture(scene, cx, cy - PICTURE.lift, PICTURE.width, PICTURE.height, {
      kind: 'gun',
      id: reward.id,
    });
    if (!pic) return;
    add(pic).setDepth(DEPTH + 2);
    const s = pic.scale;
    pic.setScale(0.2);
    scene.tweens.add({ targets: pic, scale: s, duration: 420, ease: 'Back.Out' });
  };
  fetchGunArt(scene, [reward.id], place);
  place();
  for (const t of [flag, title]) {
    t.setScale(0);
    scene.tweens.add({ targets: t, scale: 1, duration: 360, delay: 220, ease: 'Back.Out' });
  }
  let done = false;
  const close = (bought: boolean): void => {
    if (done) return;
    done = true;
    for (const o of made) if (o.active) o.destroy();
    onDone(bought);
  };
  const buy = add(
    createButton(scene, {
      x: cx,
      y: cy + BUY_DROP,
      label: formatCount(reward.cost),
      icon: 'coin',
      variant: 'reward',
      size: 'xl',
      minWidth: 320,
      onClick: () => {
        if (done) return;
        done = true;
        for (const o of made)
          if (o.active && 'setVisible' in o) (o as Phaser.GameObjects.Image).setVisible(false);
        buy.setVisible(false);
        const finish = (): void => {
          for (const o of made) if (o.active) o.destroy();
          onDone(true);
        };
        if (!buyGunWithReveal(scene, reward.id, finish)) finish();
      },
    }).setDepth(DEPTH + 3),
  );
  scene.tweens.add({
    targets: buy,
    scale: 1.07,
    duration: 420,
    ease: 'Sine.InOut',
    yoyo: true,
    repeat: -1,
  });
  add(
    createButton(scene, {
      x: view.right - CLOSE.margin - CLOSE.size / 2,
      y: view.top + CLOSE.margin + CLOSE.size / 2 + 56,
      label: '',
      icon: 'cross',
      variant: 'secondary',
      size: 'md',
      minWidth: CLOSE.size,
      onClick: () => close(false),
    }).setDepth(DEPTH + 3),
  );
  return made;
}

/**
 * A padlock breaking, the same for acts one and two and for the third star (bigger): after the
 * hit-stop it swells several times its size and shakes, cracks white, then bursts into shards and
 * a ring of light, pays a treat's worth of coins to the counter through the show's pay path and
 * clangs; the cage, its leader and the rescued row react.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import { EASE } from '../../../utils/tween';
import { view } from '../../../utils/view';
import type { ShowRescuedRow } from '../row/ShowRescuedRow';
import type { PadlockPicture } from '../ShowCage';
import { fullBand } from '../showRules';
import { CLIMAX_DEPTH, HIT_STOP_MS, LOCK_BREAK } from './climax.data';
import type { ClimaxFx } from './ClimaxFx';
import { padlockBonus, particleCount } from './climaxRules';
import type { ClimaxDeps } from './ShowClimax';

/** A pan from where something happens on screen (-1 left, 1 right). */
export function panOf(x: number): number {
  return Math.max(-1, Math.min(1, (x - view.centreX) / (view.width / 2)));
}

/** What breaking a padlock needs: the show's parts, the effects and the row. */
export interface BreakDeps extends ClimaxDeps {
  readonly fx: ClimaxFx;
  readonly row: ShowRescuedRow | null;
}

/** Breaks the padlock `pic` (the hit-stop has just begun); `onBurst` is called as it bursts. */
export function breakPadlock(
  d: BreakDeps,
  pic: PadlockPicture,
  big: boolean,
  onBurst: () => void,
): void {
  swellPadlock(d.scene, d.fx, pic, big, () => {
    burst(d, pic, big);
    onBurst();
  });
}

/** The padlock `pic` swells, shakes and cracks white; `onCrack` is called when it is ready to burst (shared with the Concert). */
export function swellPadlock(
  scene: Phaser.Scene,
  fx: ClimaxFx,
  pic: PadlockPicture,
  big: boolean,
  onCrack: () => void,
): void {
  fx.glowAt(pic.x, pic.y, big ? LOCK_BREAK.bigRingReach : LOCK_BREAK.ringReach);
  const copy = scene.add
    .image(pic.x, pic.y, pic.key)
    .setDisplaySize(pic.width, pic.height)
    .setDepth(CLIMAX_DEPTH + 4);
  const swell = copy.scaleX * (big ? LOCK_BREAK.bigSwell : LOCK_BREAK.swell);
  const ms = big ? LOCK_BREAK.bigSwellMs : LOCK_BREAK.swellMs;
  scene.tweens.add({
    targets: copy,
    scale: swell,
    duration: ms,
    delay: HIT_STOP_MS,
    ease: EASE.bouncy,
    onComplete: () => {
      copy.setTintFill(0xffffff).setScale(swell * 1.12);
      scene.time.delayedCall(LOCK_BREAK.crackMs, () => {
        copy.destroy();
        onCrack();
      });
    },
  });
  scene.tweens.add({
    targets: copy,
    angle: { from: -9, to: 9 },
    duration: ms / 4,
    delay: HIT_STOP_MS,
    yoyo: true,
    repeat: 1,
  });
}

/** The padlock bursts into shards and a ring of light, pays its bonus, and the cage, its leader and the row react. */
function burst(d: BreakDeps, pic: PadlockPicture, big: boolean): void {
  const { kit, world, gun, fx } = d;
  fx.shardsAt(
    pic.x,
    pic.y,
    big ? LOCK_BREAK.bigShards : LOCK_BREAK.shards,
    LOCK_BREAK.shardSpeed * (big ? 1.3 : 1),
  );
  fx.ringAt(pic.x, pic.y, big ? LOCK_BREAK.bigRingReach : LOCK_BREAK.ringReach);
  const coins = particleCount(LOCK_BREAK.coinsFlown, fx.lowPower);
  const around = Array.from({ length: coins }, (_, i) => ({
    x: pic.x + Math.cos((i / coins) * Math.PI * 2) * pic.width * 0.4,
    y: pic.y + Math.sin((i / coins) * Math.PI * 2) * pic.height * 0.4,
  }));
  d.row?.cheer();
  kit.pay.payBurst(around, padlockBonus(fullBand(world), gun.coinBoost));
  waterSound.impact('metal', panOf(pic.x), 0.95);
  audioOrchestra.accent('cheer');
  kit.leader?.lockBroken((i) => kit.hud.pulseStar(i));
  const leader = kit.leader?.spot;
  if (leader) kit.fx.burstAt(leader.x, leader.footY - leader.height / 2, leader.height * 0.35);
}

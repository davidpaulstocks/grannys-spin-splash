/**
 * The pick's passing effects: the card not taken breaking into shards, the sparkles that twinkle round the
 * cards, the pointing hand of a session's first pick, and the quick NEW over her hands as the chosen one
 * lands. Each is a few baked pictures moved by tweens (none in light mode where it is only decoration).
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { PICK_SHARD, PICK_SPARK } from './pickArt';
import { PICK } from './pick.data';
import type { PickCard } from './PickCard';

/** The card not taken: hidden at once and replaced by shards that burst out and fall away. */
export function shatterCard(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  card: PickCard,
): void {
  const { w, h } = card.halfSize;
  const x = card.root.x;
  const y = card.root.y;
  card.root.setVisible(false);
  const n = lightFx() ? PICK.shardsLight : PICK.shards;
  for (let i = 0; i < n; i++) {
    const sx = x + (Math.random() * 2 - 1) * w * 0.8;
    const sy = y + (Math.random() * 2 - 1) * h * 0.8;
    const shard = scene.add
      .image(sx, sy, PICK_SHARD)
      .setScale(BAKED_SCALE * (0.9 + Math.random() * 1.1))
      .setTint(i % 3 === 0 ? COLOUR.cloud : card.colour)
      .setRotation(Math.random() * 6.28);
    parent.add(shard);
    const dx = (sx - x) * 0.9 + (Math.random() * 2 - 1) * 60;
    scene.tweens.add({
      targets: shard,
      x: sx + dx,
      y: sy + 140 + Math.random() * 160,
      rotation: shard.rotation + (Math.random() * 2 - 1) * 5,
      alpha: 0,
      scale: shard.scale * 0.5,
      duration: PICK.shatterMs,
      ease: 'Quad.In',
      onComplete: () => shard.destroy(),
    });
  }
}

/** Sparkles twinkling round the two cards (none in light mode). */
export function addSparkles(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  cards: readonly PickCard[],
): void {
  if (lightFx()) return;
  for (let i = 0; i < PICK.sparkles; i++) {
    const c = cards[i % cards.length];
    const { w, h } = c.halfSize;
    const a = Math.random() * Math.PI * 2;
    const sx = c.cx + Math.cos(a) * (w + 20 + Math.random() * 30);
    const sy = c.cy + Math.sin(a) * (h + 16 + Math.random() * 24);
    const spark = scene.add
      .image(sx, sy, PICK_SPARK)
      .setScale(0)
      .setTint(i % 2 ? COLOUR.sunnyGold : c.colour);
    parent.addAt(spark, 1);
    scene.tweens.add({
      targets: spark,
      scale: BAKED_SCALE * (0.6 + Math.random() * 0.8),
      rotation: 1.5,
      duration: 380 + Math.random() * 300,
      delay: 200 + Math.random() * 900,
      yoyo: true,
      repeat: -1,
      repeatDelay: 300 + Math.random() * 900,
      ease: 'Sine.InOut',
    });
  }
}

/** The pointing hand: taps the left card, then the right, until the pick settles. Null with no hand picture. */
export function addTapHand(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  cards: readonly PickCard[],
): Phaser.GameObjects.Image | null {
  if (!scene.textures.exists(SPRITE_KEYS.hintHand)) return null;
  const hand = scene.add
    .image(cards[0].cx + 30, cards[0].cy - 40, SPRITE_KEYS.hintHand)
    .setOrigin(0.25, 0.08);
  hand.setScale(140 / Math.max(1, hand.height)).setAlpha(0);
  parent.add(hand);
  const base = hand.scale;
  const at = PICK.handAtMs;
  // Fades in on the left card, presses, glides to the right card, presses, and back, until the pick settles.
  scene.tweens.add({ targets: hand, alpha: 1, duration: 220, delay: at });
  scene.tweens.add({
    targets: hand,
    scale: base * 0.8,
    duration: 150,
    yoyo: true,
    repeat: -1,
    repeatDelay: 750,
    delay: at + 250,
    ease: 'Quad.In',
  });
  scene.tweens.add({
    targets: hand,
    x: cards[1].cx + 30,
    duration: 420,
    yoyo: true,
    hold: 630,
    repeat: -1,
    repeatDelay: 630,
    delay: at + 630,
    ease: 'Sine.InOut',
  });
  return hand;
}

/** A quick NEW over her hands as the chosen launcher lands. */
export function popNew(scene: Phaser.Scene, at: { x: number; y: number }, colour: number): void {
  const t = scene.add
    .text(at.x, at.y - 90, 'NEW!', textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setDepth(PICK.depth + 1)
    .setScale(0)
    .setRotation(-0.12);
  t.setShadow(0, 4, Phaser.Display.Color.IntegerToColor(colour).rgba, 0, true, true);
  scene.tweens.chain({
    targets: t,
    tweens: [
      { scale: 1.25, duration: 170, ease: 'Back.Out' },
      { scale: 1, duration: 120 },
      { y: at.y - 150, alpha: 0, duration: PICK.newPopMs - 290, delay: 120, ease: 'Quad.In' },
    ],
    onComplete: () => t.destroy(),
  });
}

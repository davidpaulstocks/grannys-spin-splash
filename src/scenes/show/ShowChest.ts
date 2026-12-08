/**
 * The chest at the end of a show that restores a place for the first time: one per place, ever.
 * A wooden chest with a gold band (drawn and baked for now; it will be painted later) bounces,
 * opens after a moment and the next blaster up the ladder that the player does not own rises out
 * with the same celebration a gig uses. If every blaster is owned it holds coins instead.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { SPRITE_KEYS } from '../../assets/keys';
import { drawCoinIcon } from '../../ui/icons';
import { addBaked, bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { celebrateBlaster, type BlasterSlot } from '../game/BlasterPrize';
import type { ChestPrize } from './chestRules';

/** The chest's size and look. */
const CHEST = { width: 220, bodyHeight: 96, lidHeight: 62, outline: 5, band: 34 } as const;
const WOOD = 0xa8693a;
const WOOD_DARK = 0x6f4120;
const KEY = { body: 'show-chest-body', lid: 'show-chest-lid', glow: 'show-chest-glow' } as const;
/** Timing: the bounces, the wait before it opens, how far the lid swings. */
const TIMING = {
  bounceMs: 150,
  bounces: 2,
  openAfterMs: 700,
  lidDegrees: -108,
  lidMs: 260,
} as const;
const GLOW = { width: 190, height: 70, alpha: 0.9 } as const;
const COIN_RISE = { radius: 34, lift: 150, ms: 700 } as const;
/** How long after the prize has landed the card may go on by itself, ms. */
export const CHEST_SETTLE_MS = 600;

function bakeChest(scene: Phaser.Scene): void {
  const w = CHEST.width;
  const half = w / 2 + CHEST.outline;
  const plank = (g: Phaser.GameObjects.Graphics, x: number, y: number): void => {
    g.lineStyle(2, WOOD_DARK, 0.7);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    g.strokePath();
  };
  bakeGraphicsRect(scene, KEY.body, half, CHEST.bodyHeight / 2 + CHEST.outline, (g) => {
    const top = -CHEST.bodyHeight / 2;
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(
      -w / 2 - CHEST.outline,
      top - CHEST.outline,
      w + CHEST.outline * 2,
      CHEST.bodyHeight + CHEST.outline * 2,
      16,
    );
    g.fillStyle(WOOD, 1);
    g.fillRoundedRect(-w / 2, top, w, CHEST.bodyHeight, 12);
    g.fillStyle(WOOD_DARK, 1);
    g.fillRect(-w / 2 + 6, top, w - 12, 12);
    plank(g, -w / 2, top + 44);
    plank(g, -w / 2, top + 72);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRect(-CHEST.band / 2, top, CHEST.band, CHEST.bodyHeight);
    g.lineStyle(3, COLOUR.ink, 1);
    g.strokeRect(-CHEST.band / 2, top, CHEST.band, CHEST.bodyHeight);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-w / 2, top + CHEST.bodyHeight - 16, 26, 16, 6);
    g.fillRoundedRect(w / 2 - 26, top + CHEST.bodyHeight - 16, 26, 16, 6);
  });
  // The lid is drawn with its hinge edge at the bottom left, so it swings about that corner.
  bakeGraphicsRect(scene, KEY.lid, half, CHEST.lidHeight / 2 + CHEST.outline, (g) => {
    const top = -CHEST.lidHeight / 2;
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(
      -w / 2 - CHEST.outline,
      top - CHEST.outline,
      w + CHEST.outline * 2,
      CHEST.lidHeight + CHEST.outline * 2,
      30,
    );
    g.fillStyle(shade(WOOD, 1.1), 1);
    g.fillRoundedRect(-w / 2, top, w, CHEST.lidHeight, { tl: 28, tr: 28, bl: 4, br: 4 });
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRect(-CHEST.band / 2, top, CHEST.band, CHEST.lidHeight);
    g.lineStyle(3, COLOUR.ink, 1);
    g.strokeRect(-CHEST.band / 2, top, CHEST.band, CHEST.lidHeight);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, top + CHEST.lidHeight - 6, 9);
  });
  bakeGraphics(scene, KEY.glow, GLOW.width / 2, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 0.35);
    g.fillEllipse(0, 0, GLOW.width, GLOW.height);
    g.fillStyle(0xfff4c8, 0.6);
    g.fillEllipse(0, 0, GLOW.width * 0.65, GLOW.height * 0.6);
  });
}

/** What opening the chest needs from the end card. */
export interface ChestConfig {
  readonly scene: Phaser.Scene;
  /** Where the chest sits on the card (its middle). */
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly prize: ChestPrize;
  /** Where Granny is, for the blaster to fly to. */
  readonly grannyAt: () => { x: number; y: number };
  /** The room the end card gives the prize (its height) and the picture height inside it, for a blaster. */
  readonly slotHeight?: number;
  readonly pictureHeight?: number;
  /** The prize has landed: the card may go on. */
  readonly onDone: () => void;
}

/** Builds the chest: it bounces, opens, and gives up its prize. Returns what to destroy. */
export function showChest(c: ChestConfig): Phaser.GameObjects.GameObject[] {
  const { scene } = c;
  if (paintedChestReady(scene)) return showPaintedChest(c);
  bakeChest(scene);
  const body = addBaked(scene, KEY.body).setPosition(c.x, c.y).setDepth(c.depth);
  const glow = addBaked(scene, KEY.glow)
    .setPosition(c.x, c.y - CHEST.bodyHeight / 2)
    .setDepth(c.depth + 1)
    .setAlpha(0);
  const hingeX = c.x - CHEST.width / 2;
  const hingeY = c.y - CHEST.bodyHeight / 2;
  const lid = addBaked(scene, KEY.lid)
    .setOrigin(0, 1)
    .setPosition(hingeX, hingeY)
    .setDepth(c.depth + 2);
  const all: Phaser.GameObjects.GameObject[] = [body, glow, lid];
  // It bounces, waits a beat, then the lid swings open and the prize comes out.
  scene.tweens.add({
    targets: [body, lid],
    scaleY: { from: lid.scaleY, to: lid.scaleY * 0.88 },
    duration: TIMING.bounceMs,
    yoyo: true,
    repeat: TIMING.bounces,
    ease: EASE.standardOut,
  });
  scene.time.delayedCall(TIMING.openAfterMs, () => {
    if (!body.active) return;
    audioOrchestra.accent('golden');
    scene.tweens.add({
      targets: lid,
      angle: TIMING.lidDegrees,
      duration: TIMING.lidMs,
      ease: EASE.bouncy,
    });
    scene.tweens.add({ targets: glow, alpha: GLOW.alpha, duration: TIMING.lidMs });
    const origin = { x: c.x, y: c.y - CHEST.bodyHeight / 2 };
    if (c.prize.kind === 'blaster') {
      scene.tweens.add({
        targets: [body, lid, glow],
        alpha: 0,
        duration: CHEST_FADE_MS,
        delay: TIMING.lidMs,
      });
      celebrateBlaster(scene, c.prize.gun, c.grannyAt, () => c.onDone(), origin, slotOf(c));
    } else {
      all.push(...riseCoins(scene, origin, c.prize.amount, c.depth + 3, c.onDone));
    }
  });
  return all;
}

/** The blaster's slot on the card, when the card has given one: where the chest stood. */
function slotOf(c: ChestConfig): BlasterSlot | undefined {
  return c.pictureHeight === undefined
    ? undefined
    : { x: c.x, y: c.y, pictureHeight: c.pictureHeight };
}

/** The chest and its glow fade out as a blaster takes their place on the card. */
const CHEST_FADE_MS = 240;

/** The painted chest's pictures (public/sprites/ui, fetched by the show when the place is not restored yet). */
export const CHEST_PICTURES = [
  { key: SPRITE_KEYS.mapObject('chest_closed'), path: SPRITE_KEYS.mapObjectPath('chest_closed') },
  { key: SPRITE_KEYS.mapObject('chest_open'), path: SPRITE_KEYS.mapObjectPath('chest_open') },
] as const;
/** How tall the painted chest is on the card, px. */
const PAINTED_HEIGHT = 210;
/** The swell as the lid opens (x) and the prize's rise point, as a share of the chest's height above its middle. */
const PAINTED_OPEN_POP = 1.12;
const PAINTED_MOUTH = 0.32;

/** True when both painted pictures are loaded. */
function paintedChestReady(scene: Phaser.Scene): boolean {
  return CHEST_PICTURES.every((p) => scene.textures.exists(p.key));
}

/** The painted chest: it bounces, swaps to its open picture with a pop, and gives up its prize. */
function showPaintedChest(c: ChestConfig): Phaser.GameObjects.GameObject[] {
  const { scene } = c;
  const height = Math.min(PAINTED_HEIGHT, c.slotHeight ?? PAINTED_HEIGHT);
  const [closedKey, openKey] = [CHEST_PICTURES[0].key, CHEST_PICTURES[1].key];
  bakeChest(scene);
  const glow = addBaked(scene, KEY.glow)
    .setPosition(c.x, c.y - height * PAINTED_MOUTH)
    .setDepth(c.depth)
    .setAlpha(0);
  const chest = scene.add.image(c.x, c.y, closedKey).setDepth(c.depth + 1);
  const fit = (key: string): number => height / scene.textures.get(key).getSourceImage().height;
  const base = fit(closedKey);
  chest.setScale(base);
  const all: Phaser.GameObjects.GameObject[] = [glow, chest];
  scene.tweens.add({
    targets: chest,
    scaleY: base * 0.9,
    duration: TIMING.bounceMs,
    yoyo: true,
    repeat: TIMING.bounces,
    ease: EASE.standardOut,
  });
  scene.time.delayedCall(TIMING.openAfterMs, () => {
    if (!chest.active) return;
    audioOrchestra.accent('golden');
    chest.setTexture(openKey).setScale(fit(openKey) * PAINTED_OPEN_POP);
    scene.tweens.add({
      targets: chest,
      scale: fit(openKey),
      duration: TIMING.lidMs,
      ease: EASE.bouncy,
    });
    scene.tweens.add({ targets: glow, alpha: GLOW.alpha, duration: TIMING.lidMs });
    const origin = { x: c.x, y: c.y - height * PAINTED_MOUTH };
    if (c.prize.kind === 'blaster') {
      scene.tweens.add({
        targets: [chest, glow],
        alpha: 0,
        duration: CHEST_FADE_MS,
        delay: TIMING.lidMs,
      });
      celebrateBlaster(scene, c.prize.gun, c.grannyAt, () => c.onDone(), origin, slotOf(c));
    } else {
      all.push(...riseCoins(scene, origin, c.prize.amount, c.depth + 3, c.onDone));
    }
  });
  return all;
}

/** The coins version of the prize: a coin and its number rise from the open chest. */
function riseCoins(
  scene: Phaser.Scene,
  at: { x: number; y: number },
  amount: number,
  depth: number,
  done: () => void,
): Phaser.GameObjects.GameObject[] {
  const coin = scene.add.graphics({ x: at.x - 70, y: at.y }).setDepth(depth);
  drawCoinIcon(coin, COIN_RISE.radius + 2, COLOUR.ink, COLOUR.ink);
  drawCoinIcon(coin, COIN_RISE.radius, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.72));
  const label = scene.add
    .text(
      at.x - 20,
      at.y,
      `+${formatCount(amount)}`,
      textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    )
    .setOrigin(0, 0.5)
    .setDepth(depth);
  scene.tweens.add({
    targets: [coin, label],
    y: `-=${COIN_RISE.lift}`,
    duration: COIN_RISE.ms,
    ease: EASE.bouncy,
    onComplete: done,
  });
  return [coin, label];
}

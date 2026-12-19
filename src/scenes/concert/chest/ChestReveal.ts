/**
 * The chest's blaster reveal: a short slam over the map, not a film. The map and the chest stay
 * visible behind a soft dim; a flash and a shake on the first frame, the blaster swells out of the
 * chest to the middle in a glow of its rarity colour, its name and rarity land, POWER counts up
 * and it closes by itself in under 2.2 s. A tap anywhere or the SKIP button closes it at once.
 * The blaster is equipped on the first frame (the caller's `onUse`), so it is Granny's the moment
 * it appears. Nothing here waits for a picture: the caller only opens it when the picture is loaded.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../config';
import { GUN_LADDER_DEFS } from '../../../entities/gun/gun.data';
import { powerRatingAt } from '../../../entities/gun/gunLevels';
import { spawnConfetti } from '../../../entities/waterParticle/splashVFX';
import { createButton } from '../../../ui/Button';
import { rarityColour } from '../../../ui/gunRarity';
import { MIN_TAP } from '../../../ui/menu/menuFrame';
import { skipButtonSpot } from '../../../ui/reveal/skipRules';
import { addRewardPicture } from '../../../ui/RewardParts';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../../utils/view';
import {
  CHEST_REVEAL_DEPTH,
  CHEST_REVEAL_DIM_ALPHA,
  CHEST_REVEAL_FLASH,
  CHEST_REVEAL_GLOW_SCALE,
  CHEST_REVEAL_IN_MS,
  CHEST_REVEAL_NAME_AT_MS,
  CHEST_REVEAL_NAME_DY,
  CHEST_REVEAL_NAME_MAX_WIDTH,
  CHEST_REVEAL_PICTURE,
  CHEST_REVEAL_POWER_DY,
  CHEST_REVEAL_SHAKE,
  CHEST_REVEAL_SKIP,
  CHEST_REVEAL_TAG_DY,
  CHEST_REVEAL_Y_SHARE,
} from './chestReveal.data';
import { armHardClose } from './chestHardClose';
import { chestRevealTotalMs, powerShown, pressCloses } from './chestRevealRules';

const GLOW_KEY = 'chest-reveal-glow';
const GLOW_HALF = 128;
const GLOW_RINGS = 8;
const CONFETTI = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen] as const;

/** What the reveal needs. */
export interface ChestRevealConfig {
  readonly gunId: string;
  /** The blaster Granny held before (the POWER number counts up from its power). */
  readonly previousGunId: string;
  /** Where the chest's feet are on the screen: the picture swells out of there. */
  readonly from: { readonly x: number; readonly y: number };
  /** A press sped the hand-over up: it closes by itself sooner. */
  readonly fast?: boolean;
  /** Equip the blaster: called on the first frame. */
  readonly onUse: () => void;
  /** Called once, after the overlay is gone. */
  readonly onClosed: () => void;
}

/** Opens the slam over `scene`; returns a function that closes it at once. */
export function showChestReveal(scene: Phaser.Scene, c: ChestRevealConfig): () => void {
  const gun = GUN_LADDER_DEFS.find((g) => g.id === c.gunId);
  if (!gun) {
    c.onClosed();
    return () => undefined;
  }
  const before = GUN_LADDER_DEFS.find((g) => g.id === c.previousGunId) ?? gun;
  const powerFrom = powerRatingAt(before, 1);
  const powerTo = powerRatingAt(gun, 1);
  const colour = rarityColour(gun.rarity);
  const cx = view.centreX;
  const cy = view.top + view.height * CHEST_REVEAL_Y_SHARE;
  const root = scene.add.container(0, 0).setDepth(CHEST_REVEAL_DEPTH);
  const startedAt = scene.time.now;
  let open = true;
  const totalMs = chestRevealTotalMs(c.fast === true);

  const dim = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, CHEST_REVEAL_DIM_ALPHA)
    .setOrigin(0)
    .setInteractive();
  root.add(dim);

  bakeGraphics(scene, GLOW_KEY, GLOW_HALF, (g) => {
    for (let i = GLOW_RINGS; i >= 1; i--) {
      g.fillStyle(0xffffff, 0.12).fillCircle(0, 0, (GLOW_HALF * i) / GLOW_RINGS);
    }
  });
  const glow = addBaked(scene, GLOW_KEY)
    .setPosition(c.from.x, c.from.y)
    .setTint(colour)
    .setScale(0.2);
  const box = CHEST_REVEAL_PICTURE;
  glow.setDisplaySize(box.width * CHEST_REVEAL_GLOW_SCALE, box.width * CHEST_REVEAL_GLOW_SCALE);
  glow.setScale(0.1);
  const picture = addRewardPicture(scene, c.from.x, c.from.y, box.width, box.height, {
    kind: 'gun',
    id: gun.id,
  });
  const pictureScale = picture?.scaleX ?? 1;
  picture?.setScale(pictureScale * 0.2);
  const name = scene.add
    .text(
      cx,
      cy + CHEST_REVEAL_NAME_DY,
      gun.name,
      textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  if (name.width > CHEST_REVEAL_NAME_MAX_WIDTH)
    name.setScale(CHEST_REVEAL_NAME_MAX_WIDTH / name.width);
  const tag = scene.add
    .text(
      cx,
      cy + CHEST_REVEAL_TAG_DY,
      `NEW  ${gun.rarity.toUpperCase()}`,
      textStyle('displayM', hex(colour), COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  const power = scene.add
    .text(
      cx,
      cy + CHEST_REVEAL_POWER_DY,
      String(powerFrom),
      textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  root.add([glow, name, tag, power]);
  if (picture) root.add(picture);

  const flash = scene.add
    .rectangle(
      COVER_LEFT,
      COVER_TOP,
      COVER_WIDTH,
      COVER_HEIGHT,
      COLOUR.cloud,
      CHEST_REVEAL_FLASH.alpha,
    )
    .setOrigin(0);
  root.add(flash);
  scene.tweens.add({ targets: flash, alpha: 0, duration: CHEST_REVEAL_FLASH.ms });
  scene.tweens.add({
    targets: glow,
    x: cx,
    y: cy,
    scale: 1,
    duration: CHEST_REVEAL_IN_MS,
    ease: EASE.standardOut,
  });
  if (picture) {
    scene.tweens.add({
      targets: picture,
      x: cx,
      y: cy,
      scale: pictureScale,
      duration: CHEST_REVEAL_IN_MS,
      ease: EASE.bouncy,
    });
  }
  audioOrchestra.accent('golden');
  if (!LOW_POWER) {
    scene.cameras.main.shake(CHEST_REVEAL_SHAKE.ms, CHEST_REVEAL_SHAKE.power);
    spawnConfetti(scene, cx, cy, CONFETTI, CHEST_REVEAL_DEPTH - 1);
  }
  c.onUse();

  // The window's clock closes it whatever the scene's clock does (a slow phone, a restart).
  const disarm = armHardClose(() => close());
  const close = (): void => {
    if (!open) return;
    open = false;
    disarm();
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, onShutdown);
    scene.tweens.killTweensOf(root.list);
    root.destroy();
    c.onClosed();
  };
  const onShutdown = (): void => {
    open = false;
    disarm();
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
  };
  const onUpdate = (): void => {
    const elapsed = scene.time.now - startedAt;
    if (elapsed >= CHEST_REVEAL_NAME_AT_MS) {
      name.setAlpha(1);
      tag.setAlpha(1);
      power.setAlpha(1);
      power.setText(String(powerShown(elapsed, powerFrom, powerTo)));
    }
    if (elapsed >= totalMs) close();
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, onShutdown);

  dim.on('pointerup', () => {
    if (pressCloses(scene.time.now - startedAt)) close();
  });
  // SKIP is there from the first frame: big, bottom centre, clear of a phone's browser bar.
  const spot = skipButtonSpot(1, view.bottom, view.centreX, CHEST_REVEAL_SKIP.height, MIN_TAP);
  const skip = createButton(scene, {
    x: spot.x,
    y: spot.y,
    label: '',
    icon: 'skip',
    variant: 'secondary',
    size: 'lg',
    minWidth: CHEST_REVEAL_SKIP.minWidth,
    onClick: close,
  }).setScale(spot.scale);
  root.add(skip);
  return close;
}

function hex(colour: number): string {
  return `#${colour.toString(16).padStart(6, '0')}`;
}

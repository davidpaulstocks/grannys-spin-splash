/**
 * Drawing pieces of the gun panel (`GunHero`): the five big level pips with their pop-in, the line
 * of words under them, and the action buttons.
 */

import type Phaser from 'phaser';

import { MAX_GUN_LEVEL } from '../entities/gun/gun.data';
import { formatCount } from '../systems/Rewards';
import { COLOUR, shade } from '../utils/colour';
import { BOUNCE_OVERSHOOT, DURATION, EASE } from '../utils/tween';
import { createButton } from './Button';
import { shake } from './gunCardParts';
import type { GunCardRow, GunCardState } from './gunCardState.types';
import { spawnSparkles } from './sparkle';

const PIP_RADIUS = 14;
const PIP_SPACING = 40;
const PIP_OUTLINE_PX = 3;
const PIP_POP_FROM = 0.2;
const PIP_STAGGER_MS = 90;
const EMPTY_PIP = shade(COLOUR.cloud, 0.82);
export const DISABLED_ALPHA = 0.55;
/** After a purchase the button ignores taps for this long, so it cannot be hammered. */
export const BUTTON_LOCK_MS = 600;
/** Below this panel width the two buttons stack instead of standing side by side. */
export const SIDE_BY_SIDE_WIDTH = 600;
const BUTTON_SIDE_PADDING = 24;
const BUTTON_GAP = 16;
const BUTTON_BOTTOM_INSET = 76;
const STACK_STEP = 104;

/** The row as text, for the current counted values `a` and `b`. */
export function rowText(row: GunCardRow, a: number, b: number): string {
  const first = row.format(a);
  const text =
    row.to === undefined ? `${row.prefix} ${first}` : `${row.prefix} ${first} → ${row.format(b)}`;
  return text.trim();
}

/** Five big level pips centred on `cx`, filled up to `filled`; those from `bounceFrom` up pop in with a sparkle. */
export function addPips(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  cx: number,
  y: number,
  filled: number,
  bounceFrom?: number,
): void {
  for (let i = 0; i < MAX_GUN_LEVEL; i++) {
    const pip = scene.add.graphics({ x: cx + (i - (MAX_GUN_LEVEL - 1) / 2) * PIP_SPACING, y });
    const isFilled = i < filled;
    pip.fillStyle(isFilled ? COLOUR.sunnyGold : EMPTY_PIP, 1);
    pip.fillCircle(0, 0, PIP_RADIUS);
    pip.lineStyle(PIP_OUTLINE_PX, COLOUR.ink, 1);
    pip.strokeCircle(0, 0, PIP_RADIUS);
    parent.add(pip);
    if (isFilled && bounceFrom !== undefined && i >= bounceFrom) {
      pip.setScale(PIP_POP_FROM);
      scene.tweens.add({
        targets: pip,
        scale: 1,
        delay: (i - bounceFrom) * PIP_STAGGER_MS,
        duration: DURATION.celebration,
        ease: EASE.bouncy,
        easeParams: [BOUNCE_OVERSHOOT],
      });
      spawnSparkles(scene, pip.x, pip.y, parent.depth + 1);
    }
  }
}

export interface HeroButtonsConfig {
  /** Panel centre x and bottom edge y. */
  readonly x: number;
  readonly bottom: number;
  readonly width: number;
  readonly state: GunCardState;
  /** The action went through (true) or coins were short (false). */
  readonly onAction: () => boolean;
  readonly onBlast: () => void;
}

/** Mutable lock shared with the hero so a rebuilt panel keeps its 600 ms guard. */
export interface ButtonLock {
  until: number;
}

/** Adds the action buttons, anchored from the panel's bottom edge, to `parent`. */
export function addHeroButtons(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  config: HeroButtonsConfig,
  lock: ButtonLock,
): void {
  const { state, x, bottom, width } = config;
  const owned = state.owned;
  const blastable = !owned && state.canBlast === true;
  const sideBySide = width >= SIDE_BY_SIDE_WIDTH;
  const rowY = bottom - BUTTON_BOTTOM_INSET;
  const buyY = blastable && !sideBySide ? rowY - STACK_STEP : rowY;
  const half = (width - BUTTON_SIDE_PADDING * 2 - BUTTON_GAP) / 2;
  const buyX = blastable && sideBySide ? x - (half + BUTTON_GAP) / 2 : x;
  const minWidth = blastable && sideBySide ? half : width - BUTTON_SIDE_PADDING * 2;

  if (state.price === null) {
    const tag = createButton(scene, {
      x,
      y: rowY,
      label: 'MAX LEVEL',
      variant: 'secondary',
      size: 'lg',
      minWidth,
      onClick: () => undefined,
    });
    tag.setAlpha(DISABLED_ALPHA);
    parent.add(tag);
    return;
  }
  const verb = owned ? 'UPGRADE' : 'BUY';
  const button = createButton(scene, {
    x: buyX,
    y: buyY,
    label: `${verb} · ${formatCount(state.price)}`,
    variant: 'primary',
    size: 'lg',
    minWidth,
    expandHitArea: false,
    onClick: () => {
      if (scene.time.now < lock.until) return;
      lock.until = scene.time.now + BUTTON_LOCK_MS;
      if (!config.onAction()) {
        lock.until = 0;
        shake(scene, button);
      }
    },
  });
  const locked = scene.time.now < lock.until;
  if (!state.canAfford || locked) button.setAlpha(DISABLED_ALPHA);
  if (locked && state.canAfford) {
    scene.time.delayedCall(lock.until - scene.time.now, () => {
      if (button.scene) button.setAlpha(1);
    });
  }
  parent.add(button);
  if (!blastable) return;
  parent.add(
    createButton(scene, {
      x: sideBySide ? x + (half + BUTTON_GAP) / 2 : x,
      y: rowY,
      label: 'SEE IT BLAST',
      variant: 'secondary',
      size: 'lg',
      minWidth,
      expandHitArea: false,
      onClick: config.onBlast,
    }),
  );
}

/**
 * The lower half of the gun reveal, beat 3: the rarity tag and POWER number,
 * then either the three stat rows (a gun just bought) or the price and the
 * player's progress toward it (a preview), and the buttons. Each piece is
 * built hidden and brought in by the reveal's timeline.
 */

import type Phaser from 'phaser';

import { GAME_WIDTH } from '../../config';
import type { GunDef } from '../../entities/gun/gun.types';
import { formatCount } from '../../systems/Rewards';
import { COLOUR_HEX } from '../../utils/colour';
import { DURATION, EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { addPowerPill, rarityHex, rarityLabel } from '../gunRarity';
import type { RevealCtx } from './RevealTracker';
import { POWER_COUNT_MS, revealLayout } from './revealTiming';

const CENTRE_X = GAME_WIDTH / 2;
const TAG_SCALE = 1.25;
const TAG_GAP = 24;
const POWER_FADE_MS = 160;
export interface TagRow {
  readonly pill: Phaser.GameObjects.Container;
  readonly power: Phaser.GameObjects.Text;
}

const powerLabel = (n: number): string => `POWER ${formatCount(n)}`;

/** The rarity pill and the POWER number side by side, centred as a pair; both hidden until shown. */
export function buildTagRow(ctx: RevealCtx, gun: GunDef, powerMax: number): TagRow {
  const { scene, root } = ctx;
  const pill = addPowerPill(scene, 0, 0, rarityLabel(gun.rarity), gun.rarity).setScale(TAG_SCALE);
  const pillWidth = pill.getBounds().width;
  const power = scene.add
    .text(0, 0, powerLabel(powerMax), textStyle('displayM', rarityHex(gun.rarity), COLOUR_HEX.ink))
    .setOrigin(0, 0.5);
  const total = pillWidth + TAG_GAP + power.width;
  const left = CENTRE_X - total / 2;
  pill.setPosition(left + pillWidth / 2, revealLayout().tagRowY).setScale(0);
  power.setPosition(left + pillWidth + TAG_GAP, revealLayout().tagRowY).setAlpha(0);
  root.add([pill, power]);
  return { pill, power };
}

/** Pops the rarity pill in. */
export function showPill(ctx: RevealCtx, tag: TagRow, instant: boolean): void {
  if (instant) {
    tag.pill.setScale(TAG_SCALE);
    return;
  }
  ctx.tracker.tween({
    targets: tag.pill,
    scale: TAG_SCALE,
    duration: DURATION.stateChange,
    ease: EASE.bouncy,
  });
}

/** Shows POWER counting from `from` to `to` (or straight at `to`). */
export function showPower(
  ctx: RevealCtx,
  tag: TagRow,
  from: number,
  to: number,
  instant: boolean,
): void {
  if (instant || from === to) {
    tag.power.setText(powerLabel(to)).setAlpha(1);
    return;
  }
  tag.power.setText(powerLabel(from));
  ctx.tracker.tween({ targets: tag.power, alpha: 1, duration: POWER_FADE_MS });
  ctx.tracker.counter({
    from,
    to,
    duration: POWER_COUNT_MS,
    ease: EASE.standardOut,
    onUpdate: (tween) => tag.power.setText(powerLabel(tween.getValue() ?? to)),
  });
}

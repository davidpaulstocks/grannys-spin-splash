/**
 * Where the path strip stands (pure, unit-tested): a row of five pips and the Gold Record, sideways in
 * the HUD's prize slot (fitted to the room it has, short of the income number) and upright on a row
 * of its own just under the HUD band, in the sky above the wall.
 */

import type { ConcertHudLayout, HudPoint, HudView } from '../concertHudLayout';
import { PRIZE_EVERY } from '../prizePath.data';
import { STRIP } from './path.data';

/** The strip's places. */
export interface StripLayout {
  /** The pips' centres, left to right, and a pip's size. */
  readonly pips: readonly HudPoint[];
  readonly pipSize: number;
  /** The record's centre and size. */
  readonly record: HudPoint;
  readonly recordSize: number;
  /** The whole strip's box, left, top, width, height. */
  readonly box: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

/** The right edge the strip may reach sideways: short of the income number. */
export function stripRight(hud: ConcertHudLayout): number {
  return hud.bankBox.x - STRIP.gap * 2;
}

/** The strip's places for screen `v`: sideways in the HUD's prize slot, upright on its own row centred under the HUD band. */
export function pathStripLayout(hud: ConcertHudLayout, v: HudView): StripLayout {
  const portrait = v.portrait;
  const height = hud.prizeBox.height;
  const room = portrait ? STRIP.uprightWidth : Math.max(0, stripRight(hud) - hud.prizeBox.x);
  const recordSize = Math.min(STRIP.recordSize, height, room * 0.4);
  const pitch = Math.max(
    STRIP.minPitch,
    Math.min(STRIP.pitch, (room - recordSize - STRIP.gap) / PRIZE_EVERY),
  );
  const width = pitch * PRIZE_EVERY + STRIP.gap + recordSize;
  const left = portrait ? (v.left + v.right) / 2 - width / 2 : hud.prizeBox.x;
  const y = portrait ? hud.bandBottom + STRIP.uprightDrop + height / 2 : hud.chest.y;
  const pips = Array.from({ length: PRIZE_EVERY }, (_, i) => ({ x: left + pitch * (i + 0.5), y }));
  return {
    pips,
    pipSize: pitch * STRIP.pipShare,
    record: { x: left + pitch * PRIZE_EVERY + STRIP.gap + recordSize / 2, y },
    recordSize,
    box: { x: left, y: y - height / 2, width, height },
  };
}

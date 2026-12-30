/** When a creature goes splat on the glass, and what the glass shows at each moment (pure, unit-tested). */

import { GLASS } from './reactions.data';

export interface GlassAsk {
  readonly bullseye: boolean;
  readonly chain: number;
  /** A 0..1 roll. */
  readonly roll: number;
  readonly sinceMs: number;
  /** A boss is winding up, or something he threw is on its way. */
  readonly danger: boolean;
}

export function splatsNow(a: GlassAsk): boolean {
  if (a.danger || a.sinceMs < GLASS.gapMs) return false;
  return (
    a.bullseye || (a.chain > 0 && a.chain % GLASS.chainEvery === 0) || a.roll < 1 / GLASS.oneIn
  );
}

/** How wide the flattened creature is on a screen of this size, px. */
export const glassWide = (width: number, height: number): number =>
  Math.min(width * GLASS.wide, height * GLASS.tallMost);

export interface GlassLook {
  /** 0 where it was hit, 1 on the glass. */
  readonly come: number;
  readonly sx: number;
  readonly sy: number;
  /** Down the glass, shares of its width. */
  readonly down: number;
  readonly alpha: number;
  readonly smear: number;
  /** How much of the smear has been drawn out by the slide, 0 to 1. */
  readonly drawn: number;
}

const { flyMs, flatMs, slideMs, dropMs, wipeMs } = GLASS;
const HIT = flyMs;
const SLIDE = HIT + flatMs;
const DROP = SLIDE + slideMs;
export const GLASS_MS = DROP + dropMs + wipeMs;
/** When it meets the glass. */
export const GLASS_HIT_MS = HIT;

const part = (v: number, from: number, len: number): number =>
  Math.max(0, Math.min(1, (v - from) / len));

/** The glass `ms` after the creature was let go; null once it is clean. */
export function glassLook(ms: number): GlassLook | null {
  if (ms >= GLASS_MS) return null;
  if (ms < HIT) {
    const k = part(ms, 0, flyMs);
    // It hangs, then it is there.
    return { come: k * k, sx: 1, sy: 1, down: 0, alpha: 1, smear: 0, drawn: 0 };
  }
  const flat = part(ms, HIT, flatMs);
  const quiver = Math.cos(flat * Math.PI * 3) * (1 - flat);
  const slide = part(ms, SLIDE, slideMs);
  const drop = part(ms, DROP, dropMs);
  const wipe = part(ms, DROP + dropMs, wipeMs);
  return {
    come: 1,
    sx: 1 + (GLASS.spread - 1) * (0.55 + 0.45 * quiver) * (1 - drop * 0.5),
    sy: 1 - (1 - GLASS.squash) * (0.45 + 0.55 * quiver) + slide * 0.1,
    down: GLASS.slide * slide * slide + GLASS.fall * drop * drop,
    alpha: 1 - drop,
    smear: GLASS.smearAlpha * part(ms, HIT, 30) * (1 - wipe),
    drawn: slide,
  };
}

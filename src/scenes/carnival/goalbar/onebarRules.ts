/** The one bar's pure rules (unit-tested): the switch, the prize slot's place, and what the slot shows. */

import { ONEBAR, ONEBAR_PARAM } from './onebar.data';

export function onebarOn(on: boolean, search: string, links: boolean): boolean {
  return on && !(links && new URLSearchParams(search).get(ONEBAR_PARAM) === '0');
}

/** The second bar (the gold bar and its coin beside the launcher's ring) is drawn only without the one bar. */
export const moneyBarShown = (one: boolean): boolean => !one;

/** The prize slot at the goal bar's right end: ring centre and radius, chest centre and size, and the width it takes. */
export interface Slot {
  readonly ringX: number;
  readonly ringY: number;
  readonly ringR: number;
  readonly chest: { x: number; y: number; w: number; h: number };
  readonly w: number;
}

/** The slot left of the hearts: `heartsLeft` their left edge, `rowY` the row's middle. */
export function slotOf(heartsLeft: number, rowY: number, portrait: boolean): Slot {
  const r = ONEBAR.ringR[portrait ? 'portrait' : 'landscape'];
  const cw = r * ONEBAR.chestW;
  const x = heartsLeft - ONEBAR.gapPx - cw / 2;
  return {
    ringX: x,
    ringY: rowY - r * ONEBAR.ringUp,
    ringR: r,
    chest: { x, y: rowY + r * ONEBAR.chestDown, w: cw, h: cw * ONEBAR.chestAspect },
    w: cw + ONEBAR.gapPx,
  };
}

/** What the slot holds: the next launcher up the ladder not owned (null: every one is owned, so a plain chest of gold). */
export function slotLauncher(owned: readonly string[], ladder: readonly string[]): string | null {
  return ladder.find((id) => !owned.includes(id)) ?? null;
}

/** Padlocks passed, as the slot hears them: a hop each time `broken` rises (never for a fall back). */
export function hopsDue(seen: number, broken: number): number {
  return Math.max(0, Math.floor(broken) - seen);
}

/** The chest's look: open while a hand-over's moment runs, glowing when full, else shut. */
export function chestLook(share: number, openLeftMs: number): 'open' | 'ready' | 'shut' {
  if (openLeftMs > 0) return 'open';
  return share >= 1 ? 'ready' : 'shut';
}

/**
 * The charge lesson's rules (pure, unit-tested): when a wave is swapped for a pack, when the demo hand
 * plays and where it is in its loop, where each pack member stands, and when the lesson is over for good.
 */

import { CALM_WAVES } from '../calm/calm.data';
import { calmNow, pick } from '../calm/calmRules';
import { view } from '../../../utils/view';
import { CHARGE_TEACH_ON, DEMO, LESSON_PLACES, PACK, PACK_WHEN } from './chargeLesson.data';

/** What the pack trigger reads at a wave's run. */
export interface PackCtx {
  readonly placeId: string;
  /** The lap, from 0 (only the first lap teaches). */
  readonly round: number;
  readonly inRound: number;
  /** The wave's beat ('run' is the only one a pack starts in) and how long it has run, ms. */
  readonly phase: string;
  readonly runMs: number;
  /** This wave was already looked at (a pack, or passed over). */
  readonly seen: boolean;
  /** The world began as a first-ever player's Garden (nothing freed yet). */
  readonly firstEver: boolean;
  /** Full blasts ever fired (the save). */
  readonly blasts: number;
  /** A full blast fired since this world began. */
  readonly blastHere: boolean;
  /** Ms since this world began, and packs already sent in it. */
  readonly placeMs: number;
  readonly packsHere: number;
  /** Things that hold a lesson back: the first ten seconds, the cold open, a boss on its way. */
  readonly first10: boolean;
  readonly coldOpen: boolean;
  readonly bossNear: boolean;
}

/** Whether the lesson is over for good (or switched off). */
export function lessonLearned(blasts: number, on = CHARGE_TEACH_ON): boolean {
  return !on || blasts >= PACK_WHEN.learnedAfter;
}

/** Why a pack comes now: the first lesson, the Kitchen's lesson, a re-teach, or none. */
export type PackReason = 'garden' | 'kitchen' | 'reteach' | null;

/** Whether this wave's throws become a pack, and why (null: leave the wave alone). */
export function packDue(c: PackCtx, on = CHARGE_TEACH_ON): PackReason {
  if (lessonLearned(c.blasts, on) || c.seen || c.phase !== 'run') return null;
  if (c.runMs > PACK_WHEN.lateMs || c.first10 || c.coldOpen || c.bossNear) return null;
  if (!LESSON_PLACES.includes(c.placeId) || c.round !== 0) return null;
  if (c.packsHere >= PACK_WHEN.maxPerPlace) return null;
  if (c.placeId === 'garden' && c.firstEver && c.blasts === 0 && c.packsHere === 0)
    if (c.inRound === PACK_WHEN.gardenWave) return 'garden';
  if (c.placeId === 'kitchen' && c.blasts === 0 && c.packsHere === 0)
    if (c.inRound === PACK_WHEN.kitchenWave) return 'kitchen';
  // Re-teach: a while in the second world with no full blast here, the next wave is a pack again.
  if (c.placeId === 'kitchen' && !c.blastHere && c.placeMs >= PACK_WHEN.reteachMs) return 'reteach';
  return null;
}

/** The calm Garden's pack waits for the stage to thin out, though not for long; everywhere else it comes at once. */
export function packHasRoom(
  list: readonly { readonly alive: boolean }[],
  runMs: number,
  portrait: boolean = view.portrait,
): boolean {
  if (!calmNow() || runMs >= CALM_WAVES.packWaitMs) return true;
  const { landscape, portrait: tall } = CALM_WAVES.packRoom;
  return list.filter((t) => t.alive).length <= (portrait ? tall : landscape);
}

/** What the demo reads each frame. */
export interface DemoCtx {
  readonly alive: number;
  readonly sincePackMs: number;
  /** The player is holding a pull (any hold stops the demo; the real charge takes over). */
  readonly holding: boolean;
  /** The player has ever started a charge in this pack's lifetime. */
  readonly triedHere: boolean;
  readonly blasts: number;
  /** A full blast has fired since the pack came. */
  readonly blastSincePack: boolean;
}

/** Whether the demo hand should be playing now. */
export function demoWanted(c: DemoCtx, on = CHARGE_TEACH_ON): boolean {
  if (lessonLearned(c.blasts, on) || c.blastSincePack || c.holding) return false;
  if (c.alive < pick<number>(DEMO.minAlive, CALM_WAVES.packDemo) && !c.triedHere) return false;
  if (c.alive === 0) return false;
  return c.sincePackMs >= DEMO.afterMs;
}

export type DemoBeat = 'reach' | 'pull' | 'hold' | 'release' | 'rest';

/** Where the demo stands `t` ms into its run: the beat, its progress 0 to 1, and the ring's fill. */
export function demoFrame(t: number): { beat: DemoBeat; p: number; fill: number; loop: number } {
  const loop = Math.floor(Math.max(0, t) / DEMO.loopMs);
  let u = Math.max(0, t) - loop * DEMO.loopMs;
  const beats: [DemoBeat, number][] = [
    ['reach', DEMO.reachMs],
    ['pull', DEMO.pullMs],
    ['hold', DEMO.holdMs],
    ['release', DEMO.releaseMs],
  ];
  for (const [beat, len] of beats) {
    if (u < len) {
      const p = u / len;
      return { beat, p, fill: beat === 'hold' ? p : beat === 'release' ? 1 : 0, loop };
    }
    u -= len;
  }
  const rest = DEMO.loopMs - DEMO.reachMs - DEMO.pullMs - DEMO.holdMs - DEMO.releaseMs;
  return { beat: 'rest', p: rest > 0 ? Math.min(1, u / rest) : 1, fill: 0, loop };
}

/** The pack's slots: offsets from its centre, px, in a staggered stack of `cols` x `rows`. */
export function packSlots(
  cols: number,
  rows: number,
  size: number,
  spacing = PACK.spacing,
): { dx: number; dy: number }[] {
  const gap = size * spacing;
  const out: { dx: number; dy: number }[] = [];
  for (let r = 0; r < rows; r++) {
    // Every other row is pushed half a gap across, so the stack is a honeycomb, not a grid.
    const shift = r % 2 === 1 ? gap / 2 : 0;
    for (let c = 0; c < cols; c++) {
      out.push({
        dx: (c - (cols - 1) / 2) * gap + shift - gap / 4,
        dy: (r - (rows - 1) / 2) * gap * 0.9,
      });
    }
  }
  return out;
}

/** The whole pack's sway at `t` ms after it arrived (0 to 1 arrival ramps the drop-in). */
export function packDrift(t: number): { x: number; y: number; arrive: number } {
  const arrive = Math.min(1, Math.max(0, t / PACK.arriveMs));
  const eased = 1 - Math.pow(1 - arrive, 3);
  const a = (t / PACK.swayMs) * Math.PI * 2;
  return {
    x: Math.sin(a) * PACK.swayPx * eased,
    y: Math.sin(a * 2) * PACK.bobPx * eased,
    arrive: eased,
  };
}

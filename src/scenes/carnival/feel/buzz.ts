/**
 * The phone's buzz (`navigator.vibrate`): a tick on a pop, firmer in a combo, a rumble that tightens as
 * the charge builds and a thump on a blast. Android only in practice (iPhones and desktops have no
 * vibrate; the call is skipped where it is missing). Never with reduced motion asked for, never while an
 * ad or the pause screen holds the game, never with the page hidden, and nothing with `FEEL_ON` off.
 */

import { adIsRunning } from '../../../systems/AdManager';
import { BUZZ, FEEL_ON } from './feel.data';
import { BuzzGate, chargeGapMs, popBuzz } from './feelRules';

const gate = new BuzzGate();
const chargeGate = new BuzzGate(0);
const pegGate = new BuzzGate(BUZZ.wheelPegGapMs);
let held = false;
let canBuzz: boolean | null = null;

function supported(): boolean {
  if (canBuzz !== null) return canBuzz;
  const nav = typeof navigator === 'undefined' ? null : navigator;
  const reduce =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  canBuzz = FEEL_ON && !!nav && typeof nav.vibrate === 'function' && !reduce;
  return canBuzz;
}

const nowMs = (): number => (typeof performance === 'undefined' ? Date.now() : performance.now());

/** The game is held (paused, a results screen, an ad): no buzz until it is let go. */
export function holdBuzz(on: boolean): void {
  held = on;
  if (on && supported()) navigator.vibrate(0);
}

function buzz(pattern: number | readonly number[], gapMs?: number, g = gate): void {
  if (!supported() || held || adIsRunning()) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  // Before the first press the browser refuses, and says so in the console.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  if (!g.take(nowMs(), gapMs)) return;
  try {
    navigator.vibrate(typeof pattern === 'number' ? pattern : [...pattern]);
  } catch {
    // A browser that refuses (no user gesture yet) is simply quiet.
  }
}

/** A creature popped while the combo is `chain` long. */
export function buzzPop(chain: number): void {
  buzz(popBuzz(chain));
}

/** A held charge at `share` (0 to 1), called every frame of the pull: a pulse when the next is due. */
export function buzzCharge(share: number): void {
  buzz(BUZZ.chargePulse, chargeGapMs(share), chargeGate);
}

/** A blast left the launcher; `full` for a full charge. */
export function buzzBlast(full: boolean): void {
  buzz(full ? BUZZ.blastFull : BUZZ.blastPart, 0);
}

/** A throw stopped by a shield. */
export function buzzBlock(): void {
  buzz(BUZZ.block);
}

/** The duel's gold throw is batted back (`ms`: longer for a perfect one). */
export function buzzReturn(ms: number): void {
  buzz(ms, 0);
}

/** The boss's last hit. */
export function buzzBossDown(): void {
  buzz(BUZZ.bossDown, 0);
}

/** The friend's cage explodes. */
export function buzzCrash(): void {
  buzz(BUZZ.cageCrash, 0);
}

/** The wheel's pull let go. */
export function buzzRelease(): void {
  buzz(BUZZ.wheelRelease, 0);
}

/** A peg passes the pointer in the slow part of the spin (the wheel says which: the last eight). */
export function buzzPeg(): void {
  buzz(BUZZ.wheelPeg, BUZZ.wheelPegGapMs, pegGate);
}

/** The wheel lands. */
export function buzzLand(): void {
  buzz(BUZZ.wheelLand, 0);
}

/** The next world is claimed. */
export function buzzClaim(): void {
  buzz(BUZZ.wheelClaim, 0);
}

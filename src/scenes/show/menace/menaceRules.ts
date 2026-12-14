/**
 * The rules of the "menace" treatment (pure, unit-tested): what a creature that harms the band
 * (a Dry-ling, Sir Blowdry, a blocker or a thief) takes from the show's coins each half second,
 * who holds what it has taken, and which instruments are being hurt. The take is sized like the
 * existing thieves' theft; it comes out of the show's coin total through `ShowPay.steal`, so it
 * can never take the total below zero, and what a creature holds comes back, with its bonus on
 * top, when it is soaked away, or is lost if the show ends with it still holding it.
 */

import { stealPerTick } from '../../../entities/visitor/theft';
import { THIEF } from '../../../entities/visitor/visitorTuning.data';

export type MenaceKind = 'small' | 'boss' | 'blocker' | 'thief';

/** How often a menace takes coins, ms: the thieves' own beat. */
export const MENACE_TICK_MS = THIEF.tickMs;
/** What each kind takes a tick, as a multiple of a thief's take. A thief itself is handled by the thief (its loot is its own). */
export const MENACE_TAKE_SHARE: Readonly<Record<MenaceKind, number>> = {
  small: 1,
  boss: 1.5,
  blocker: 1,
  thief: 0,
};
/** Most coins thrown back at a time when a menace is soaked away, so a big haul is a burst and not a flood. */
export const MENACE_RETURN_THROWS = 8;

/** A creature the treatment looks after, as the show describes it each frame. */
export interface MenaceSource {
  /** The creature itself (the key it is tracked by). */
  readonly ref: object;
  readonly kind: MenaceKind;
  readonly x: number;
  readonly y: number;
  /** Where its badge and pile stand above (x, y), px. */
  readonly lift: number;
  /** Where it landed (the arrival flash). */
  readonly landing: { readonly x: number; readonly y: number };
  /** How much of its health is left, 0 to 1, when it has a health to wear down (a Dry-ling); a health bar shows it. */
  readonly health?: number;
}

/** The coins one tick takes for a creature of `kind` in a show whose three-star yardstick is `third`. */
export function takePerTick(kind: MenaceKind, third: number): number {
  return Math.round(stealPerTick(third) * MENACE_TAKE_SHARE[kind]);
}

/** Whether an instrument is being hurt right now: silenced, dried by a Dry-ling or winding down in its warm air. */
export function isHarmed(spinner: {
  readonly silenced: boolean;
  readonly dried: boolean;
  readonly decayScale: number;
}): boolean {
  return spinner.silenced || spinner.dried || spinner.decayScale > 1;
}

/** The coins each creature holds, and what has been lost for good. */
export class MenaceLedger {
  private readonly _held = new Map<object, number>();
  private _lost = 0;

  /** `amount` coins taken by `ref`. */
  add(ref: object, amount: number): void {
    if (amount <= 0) return;
    this._held.set(ref, this.held(ref) + amount);
  }

  /** What `ref` holds. */
  held(ref: object): number {
    return this._held.get(ref) ?? 0;
  }

  /** Everything held now. */
  total(): number {
    let sum = 0;
    for (const n of this._held.values()) sum += n;
    return sum;
  }

  /** Coins lost for good: the show ended with a creature still holding them. */
  get lost(): number {
    return this._lost;
  }

  /** `ref` gives up what it holds (soaked away): returns it. */
  release(ref: object): number {
    const n = this.held(ref);
    this._held.delete(ref);
    return n;
  }

  /** `ref` goes with what it holds: it is lost. Returns it. */
  lose(ref: object): number {
    const n = this.release(ref);
    this._lost += n;
    return n;
  }

  /** Every creature gives up what it holds; returns the total. */
  releaseAll(): number {
    const n = this.total();
    this._held.clear();
    return n;
  }

  /** Every creature goes with what it holds; returns the total. */
  loseAll(): number {
    const n = this.releaseAll();
    this._lost += n;
    return n;
  }

  /** What each creature holds, for the console. */
  entries(): readonly (readonly [object, number])[] {
    return [...this._held.entries()];
  }
}

/** How many times a second the rings and badges pulse. */
const PULSE_HZ = 3;

/** The pulse of the rings and badges, 0 to 1, at `timeMs`. */
export function menacePulse(timeMs: number): number {
  return 0.5 + 0.5 * Math.sin((timeMs / 1000) * PULSE_HZ * Math.PI * 2);
}

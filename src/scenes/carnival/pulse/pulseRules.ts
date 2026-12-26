/**
 * The engagement pulse as pure rules (no Phaser, unit-tested): the milestone clock and its gates, the
 * present's seeded clock, which surprise a present holds, how far along the friend trail is, and the pay
 * model every gift is held to.
 */

import { goldMultiplier } from '../carnivalRules';
import { normalPay } from '../charge/chargeRules';
import { PLAY_MODEL } from '../charge/charge.data';
import { seeded } from '../golden/goldenRules';
import {
  GIFT_SCHEDULE,
  MILESTONES,
  MILESTONE_PAY,
  MILESTONE_SOFT_WAIT_MS,
  PULSE_MODEL,
  SURPRISE_PAY,
  SURPRISE_WEIGHTS,
  type MilestoneGift,
  type Surprise,
} from './pulse.data';

/** Everything that may keep a milestone or a present away now. */
export interface PulseMoment {
  /** In a round's play (not the results, not a pause). */
  readonly playing: boolean;
  /** The waves are running (no calm before the boss, no boss, no cage finale). */
  readonly waves: boolean;
  readonly opening: boolean;
  readonly boss: boolean;
  readonly cage: boolean;
  readonly levelBadge: boolean;
  readonly pick: boolean;
  readonly chest: boolean;
  readonly lessonPack: boolean;
  /** GOLDEN FRENZY is running. */
  readonly frenzy: boolean;
  /** The cold open or the win moment holds the stage. */
  readonly held: boolean;
  /** A golden creature is in flight (soft: a milestone waits for it a little; a present never comes). */
  readonly golden: boolean;
  /** A present is in flight (soft for a milestone). */
  readonly gift: boolean;
  /** A wave's big banner (its intro or its clear) holds the middle of the screen: a medal waits for it. */
  readonly banner?: boolean;
}

/** Nothing hard holds the stage: open play. */
export function pulseOpen(m: PulseMoment): boolean {
  return (
    m.playing &&
    m.waves &&
    !m.opening &&
    !m.boss &&
    !m.cage &&
    !m.levelBadge &&
    !m.pick &&
    !m.chest &&
    !m.lessonPack &&
    !m.frenzy &&
    !m.held
  );
}

/** A present may come now: open play, and no golden creature or present in flight (golden comes first). */
export function giftAllowed(m: PulseMoment): boolean {
  return pulseOpen(m) && !m.golden && !m.gift;
}

/** A present in flight must hurry off: a golden creature arrived, or the stage was taken. */
export function giftMustLeave(m: PulseMoment): boolean {
  return m.golden || !m.playing || m.boss || m.cage || m.pick || m.chest || m.held || !m.waves;
}

/**
 * Milestones on the session's play time. The clock counts every ms of play (boss fights too); a due
 * milestone fires at the first moment of open play, and waits for a golden creature or a present at most
 * `MILESTONE_SOFT_WAIT_MS` before firing beside it. Hard blocks (boss, cage, badge, PICK...) are always waited out.
 */
export class MilestoneClock {
  private _playMs = 0;
  private _next = 0;
  private _softWait = 0;

  constructor(
    private readonly _marks: readonly { s: number; gift: MilestoneGift }[] = MILESTONES,
  ) {}

  get playMs(): number {
    return this._playMs;
  }

  /** How many have fired. */
  get done(): number {
    return this._next;
  }

  /** `dt` ms passed (`playing`: it counts); returns the gift of a milestone firing now, or null. */
  step(dt: number, m: PulseMoment): MilestoneGift | null {
    if (m.playing) this._playMs += Math.max(0, dt);
    const mark = this._marks[this._next];
    if (!mark || this._playMs < mark.s * 1000) return null;
    if (!pulseOpen(m) || m.banner) return null;
    if (m.golden || m.gift) {
      this._softWait += Math.max(0, dt);
      if (this._softWait < MILESTONE_SOFT_WAIT_MS) return null;
    }
    this._softWait = 0;
    this._next++;
    return mark.gift;
  }

  /** Skips ahead (debug): play time set to `ms`. */
  setPlayMs(ms: number): void {
    this._playMs = ms;
  }
}

/** The present's clock: open play only, seeded so a place's rhythm is the same every time. */
export class GiftClock {
  private readonly _rng: () => number;
  private _due: number = GIFT_SCHEDULE.firstMs;
  private _open = 0;
  count = 0;

  constructor(seed: number) {
    this._rng = seeded(seed ^ 0x51f7);
  }

  get leftMs(): number {
    return this._due - this._open;
  }

  /** True when a present should come now. */
  step(dt: number, open: boolean): boolean {
    if (!open) return false;
    this._open += Math.max(0, dt);
    return this._open >= this._due;
  }

  /** One came (or was brought forward by a milestone): the next after a seeded gap. */
  came(): void {
    this.count++;
    const { gapMinMs: lo, gapMaxMs: hi } = GIFT_SCHEDULE;
    this._due = this._open + lo + (hi - lo) * this._rng();
  }

  next(): number {
    return this._rng();
  }
}

/** What a present may hold now. */
export interface SurpriseChoice {
  /** At least one friend freed, and a picture of one ready. */
  readonly friend: boolean;
  /** Granny has a heart to win back. */
  readonly heartDown: boolean;
}

/** The surprise for seeded number `r` (0 to 1), from the weights, leaving out what cannot happen now. */
export function pickSurprise(r: number, can: SurpriseChoice): Surprise {
  const kinds = (Object.keys(SURPRISE_WEIGHTS) as Surprise[]).filter(
    (k) => (k !== 'friend' || can.friend) && (k !== 'heart' || can.heartDown),
  );
  const total = kinds.reduce((a, k) => a + SURPRISE_WEIGHTS[k], 0);
  let x = Math.max(0, Math.min(0.999999, r)) * total;
  for (const k of kinds) {
    x -= SURPRISE_WEIGHTS[k];
    if (x < 0) return k;
  }
  return 'coins';
}

/** Where the place's waves stand, as the trail needs it. */
export interface TrailView {
  /** The wave slots this place plays, in order (e.g. [1, 3, 5]). */
  readonly slots: readonly number[];
  /** The wave now (in its round). */
  readonly inRound: number;
  /** The wave's own beat ('intro' | 'run' | 'clear' | 'breather' | 'tease'). */
  readonly flowPhase: string;
  /** The director's phase ('waves' | 'calm' | 'boss' | 'results'). */
  readonly phase: string;
  /** The boss has been beaten (the cage is opening, or the round is over). */
  readonly bossBeaten: boolean;
}

/** Pips lit of `pipsOf(v)`: one per wave cleared, and the last (the boss) once he falls. */
export function trailLit(v: TrailView): number {
  const n = v.slots.length;
  if (v.bossBeaten) return n + 1;
  if (v.phase !== 'waves') return n;
  const before = v.slots.filter((s) => s < v.inRound).length;
  const cleared = v.flowPhase === 'clear' || v.flowPhase === 'breather' || v.flowPhase === 'tease';
  return Math.min(n, before + (cleared ? 1 : 0));
}

/** Pips on the trail: one per wave, and one for the boss before the face. */
export function pipsOf(v: Pick<TrailView, 'slots'>): number {
  return Math.max(1, v.slots.length) + 1;
}

// ---- The pay model (units: one plain pop at chain 0). ----

/** Normal chain play over `s` seconds. */
export function normalOver(s: number): number {
  return normalPay(PLAY_MODEL.normalPopsPerS * s, PLAY_MODEL.steadyChain);
}

/** A place's pay in the model. */
export function placePay(): number {
  return normalOver(PULSE_MODEL.placeSeconds);
}

/** A plain kill on the steady chain. */
export const plainKill = (): number => goldMultiplier(PLAY_MODEL.steadyChain);

/** A mini-blast's pay: its pops at their share, on the steady chain. */
export function miniBlastPay(): number {
  let sum = 0;
  for (let i = 0; i < MILESTONE_PAY.blastPops; i++)
    sum += goldMultiplier(PLAY_MODEL.steadyChain + i) * MILESTONE_PAY.blastPayScale;
  return sum;
}

/** A power surge's extra over `ms`. */
export function surgeExtra(ms: number): number {
  return normalOver(ms / 1000) * PULSE_MODEL.surgePopGain;
}

/** What a surprise adds on top of normal play. */
export function surpriseExtra(k: Surprise): number {
  switch (k) {
    case 'coins':
      return SURPRISE_PAY.coinKills * plainKill();
    case 'surge':
      return surgeExtra(SURPRISE_PAY.surgeMs);
    case 'friend':
      return (
        normalPay(SURPRISE_PAY.friendPops, PLAY_MODEL.steadyChain) * SURPRISE_PAY.friendPayScale
      );
    case 'blast':
      return miniBlastPay();
    case 'confetti':
      return SURPRISE_PAY.confettiKills * plainKill();
    case 'heart':
      return 0;
  }
}

/** A surprise's pay against normal chain play over the model's window. */
export function surpriseAdvantage(k: Surprise): number {
  const base = normalOver(PULSE_MODEL.windowS);
  return (base + surpriseExtra(k)) / base;
}

/** The weighted mean of a present's extra (every surprise possible). */
export function meanSurpriseExtra(): number {
  const kinds = Object.keys(SURPRISE_WEIGHTS) as Surprise[];
  const total = kinds.reduce((a, k) => a + SURPRISE_WEIGHTS[k], 0);
  return kinds.reduce((a, k) => a + (SURPRISE_WEIGHTS[k] / total) * surpriseExtra(k), 0);
}

/** What one milestone gift adds. */
export function milestoneExtra(g: MilestoneGift): number {
  switch (g) {
    case 'coins':
      return MILESTONE_PAY.coinKills * plainKill();
    case 'surge':
      return surgeExtra(MILESTONE_PAY.surgeMs);
    case 'mystery':
      return meanSurpriseExtra();
    case 'blast':
      return miniBlastPay();
    case 'golden':
      return PULSE_MODEL.goldenKills * plainKill() * PULSE_MODEL.goldenShare;
  }
}

/** Every milestone gift together, against one place's pay. */
export function milestoneShare(): number {
  return MILESTONES.reduce((a, m) => a + milestoneExtra(m.gift), 0) / placePay();
}

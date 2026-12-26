/**
 * Surprises as pure rules (no Phaser, unit-tested): one seeded clock of open play for both events, kept
 * out of phase; the moments they may never come in (the golden creature's, reused); the conga's snake;
 * the leader's explosion; and the rainbow's pay, held to the model in `surprise.data.ts`.
 */

import { goldMultiplier } from '../carnivalRules';
import { normalPay } from '../charge/chargeRules';
import { PLAY_MODEL } from '../charge/charge.data';
import { goldenAllowed, seeded, type GoldenMoment } from '../golden/goldenRules';
import { CONGA, RAINBOW, SURPRISE_SCHEDULE as S } from './surprise.data';

export type SurpriseKind = 'conga' | 'rainbow';

/** Whether a surprise (or its cue) may run now: the golden creature's gates, with `busy` meaning any special event. */
export function surpriseAllowed(m: GoldenMoment): boolean {
  return goldenAllowed(m);
}

/** Whether a running surprise must leave at once (the boss or a big moment took the stage). */
export function surpriseMustEnd(m: GoldenMoment): boolean {
  return !m.playing || m.boss || m.cage || m.pick || m.chest || m.held || m.levelBadge;
}

/**
 * When the conga and the rainbow come: one clock of open play (it stands still while a moment blocks
 * them or any special event is alive), each kind with its own seeded gap, and never two starts closer
 * than `apartMs`.
 */
export class SurpriseClock {
  private readonly _rng: () => number;
  private _open = 0;
  private readonly _due: Record<SurpriseKind, number>;
  private readonly _on: Record<SurpriseKind, boolean>;
  /** Starts so far, by kind, and the open-play time of each (tests read them). */
  readonly starts: { kind: SurpriseKind; at: number }[] = [];

  constructor(seed: number, congaOn: boolean, rainbowOn: boolean) {
    this._rng = seeded(seed);
    this._on = { conga: congaOn, rainbow: rainbowOn };
    this._due = { conga: S.congaFirstMs, rainbow: S.rainbowFirstMs };
  }

  get openMs(): number {
    return this._open;
  }

  /** The next event and its time to go, ms (0 or less: due); null with both switched off. */
  next(): { kind: SurpriseKind; leftMs: number } | null {
    const kinds = (['conga', 'rainbow'] as const).filter((k) => this._on[k]);
    if (kinds.length === 0) return null;
    const kind = kinds.reduce((a, b) => (this._due[b] < this._due[a] ? b : a));
    return { kind, leftMs: this._due[kind] - this._open };
  }

  /** `dt` ms passed; `open` when nothing blocks a surprise. The kind due now, or null. */
  step(dt: number, open: boolean): SurpriseKind | null {
    if (!open) return null;
    this._open += Math.max(0, dt);
    const n = this.next();
    return n && n.leftMs <= 0 ? n.kind : null;
  }

  /** Holds `kind` back `ms` more (no creature to copy yet). */
  delay(kind: SurpriseKind, ms: number): void {
    this._due[kind] = Math.max(this._due[kind], this._open + ms);
  }

  /** `kind` started now: its next is a seeded gap away, and the other is kept `apartMs` from both. */
  came(kind: SurpriseKind): void {
    this.starts.push({ kind, at: this._open });
    const [lo, hi] =
      kind === 'conga'
        ? [S.congaGapMinMs, S.congaGapMaxMs]
        : [S.rainbowGapMinMs, S.rainbowGapMaxMs];
    this._due[kind] = this._open + lo + (hi - lo) * this._rng();
    const other: SurpriseKind = kind === 'conga' ? 'rainbow' : 'conga';
    const o = Math.max(this._due[other], this._open + S.apartMs);
    this._due[other] = o;
    // Too close together: the earlier keeps its time, the later waits until `apartMs` after it.
    const d = this._due[kind];
    if (Math.abs(o - d) < S.apartMs) {
      if (o <= d) this._due[kind] = o + S.apartMs;
      else this._due[other] = d + S.apartMs;
    }
  }

  /** Makes `kind` due `ms` of open play from now (debug and tests). */
  dueIn(kind: SurpriseKind, ms: number): void {
    this._due[kind] = this._open + ms;
  }

  /** A seeded number 0 to 1. */
  rnd(): number {
    return this._rng();
  }
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** The conga's snake: it enters on one side and leaves on the other, waving up and down. */
export interface CongaPath {
  /** Where the leader starts (off screen), x px, and the way it goes (+1 left to right). */
  readonly x0: number;
  readonly dir: 1 | -1;
  /** The middle height, px. */
  readonly y: number;
  /** Distance the leader travels, px, over `CONGA.crossMs`. */
  readonly length: number;
  /** Gap between members, px. */
  readonly spacing: number;
}

/** A conga path over a screen `left`..`right`, its middle row between `top` and `bottom`, from seeded `r1`, `r2`. */
export function congaPath(
  left: number,
  right: number,
  top: number,
  bottom: number,
  size: number,
  heightPx: number,
  r1: number,
  r2: number,
): CongaPath {
  const dir: 1 | -1 = r1 < 0.5 ? 1 : -1;
  const spacing = heightPx * CONGA.spacingShare;
  const margin = heightPx;
  const h = bottom - top;
  const y = top + h * (CONGA.rowShareMin + (CONGA.rowShareMax - CONGA.rowShareMin) * r2);
  const x0 = dir > 0 ? left - margin : right + margin;
  // The leader goes far enough that the last member is off the far side too.
  const length = right - left + margin * 2 + spacing * (size - 1);
  return { x0, dir, y, length, spacing };
}

/** Where member `i` (0 the leader) is `ms` into the crossing (it may be off screen). */
export function congaAt(p: CongaPath, i: number, ms: number): Pt {
  const s = (Math.max(0, ms) / CONGA.crossMs) * p.length - i * p.spacing;
  return {
    x: p.x0 + p.dir * s,
    y: p.y + Math.sin((s / CONGA.waveLenPx) * Math.PI * 2) * CONGA.waveAmpPx,
  };
}

/** Whether the line has left the screen (the last member gone off the far side). */
export function congaDone(ms: number): boolean {
  return ms >= CONGA.crossMs;
}

/** A member's hop (px up) and sway (radians) at beat position `beats` (member `i` sways the other way). */
export function congaDance(i: number, beats: number): { hop: number; sway: number } {
  const ph = beats - Math.floor(beats);
  const kick = Math.floor(beats) % 4 === 3 ? 1.6 : 1;
  return {
    hop: Math.sin(ph * Math.PI) * CONGA.hopPx * kick,
    sway: Math.sin(beats * Math.PI) * CONGA.swayRad * (i % 2 === 0 ? 1 : -1),
  };
}

/** How many pops the leader's explosion makes with `left` members still in line (the leader included). */
export function leaderPops(left: number): number {
  return Math.max(0, Math.min(CONGA.maxChainPops, left));
}

/**
 * The most a conga can pay, in normal pops: every member popped one by one pays one, but the leader's
 * explosion pays `leaderPayScale` for each pop it makes; the most is the leader popped first.
 */
export function congaMaxPay(size: number): number {
  return leaderPops(size) * CONGA.leaderPayScale + Math.max(0, size - CONGA.maxChainPops);
}

/** The giants one rain sends. */
export function rainbowGiants(): number {
  const span = Math.max(0, RAINBOW.spawnUntilMs - RAINBOW.firstSpawnMs);
  return Math.min(RAINBOW.max, Math.floor(span / RAINBOW.spawnEveryMs) + 1);
}

/** Whether a giant is due `ms` into the rain with `sent` already sent. */
export function giantDue(ms: number, sent: number): boolean {
  if (sent >= rainbowGiants()) return false;
  return ms >= RAINBOW.firstSpawnMs + sent * RAINBOW.spawnEveryMs;
}

/**
 * Pay over one rain (units of one plain pop at chain 0) for a player starting on chain `chain`: they hit
 * things at the normal rate; every giant takes one of those hits in place of a creature and pays
 * `payPops` plain pops with no chain multiple; the rest are normal pops.
 */
export function rainbowPay(chain: number): number {
  const hits = PLAY_MODEL.normalPopsPerS * (RAINBOW.ms / 1000);
  const giants = Math.min(rainbowGiants(), Math.floor(hits));
  return giants * RAINBOW.payPops * goldMultiplier(0) + normalPay(hits - giants, chain);
}

/** The rain's pay against normal chain play over the same time, for a player on chain `chain`. */
export function rainbowAdvantage(chain: number = PLAY_MODEL.steadyChain): number {
  const hits = PLAY_MODEL.normalPopsPerS * (RAINBOW.ms / 1000);
  return rainbowPay(chain) / normalPay(hits, chain);
}

/** The giant's fall: where it is `ms` after it appeared at (x0, y0). */
export function giantAt(x0: number, y0: number, ms: number, phase: number): Pt {
  return {
    x: x0 + Math.sin((ms / RAINBOW.swayMs) * Math.PI * 2 + phase) * RAINBOW.swayPx,
    y: y0 + (ms / 1000) * RAINBOW.fallPxPerS,
  };
}

/** How full the cue's ring is with `leftMs` to go of a `cueMs` cue (0 to 1). */
export function cueFill(leftMs: number, cueMs: number): number {
  return Math.max(0, Math.min(1, 1 - leftMs / Math.max(1, cueMs)));
}

/**
 * The stickers' rules, pure (unit-tested in `tests/unit/stickers.test.ts`): the queue that lets one
 * sticker show at a time with gaps between them and drops one that has waited too long; whether the
 * stage is too busy for one; and where it stands (on the side away from the aim, never near the reticle).
 */

import { STICKER, STICKERS, type StickerKind } from './stickers.data';

/** The order stickers are taken in when several wait: the hoard's link first, the hearts, the stones, then praise. */
const PRIORITY: readonly StickerKind[] = [
  'boss',
  'super',
  'launcher',
  'heart',
  'wow',
  'stone',
  'pro',
  'cap',
  'chain',
  'nice',
];

interface Offer {
  readonly kind: StickerKind;
  readonly at: number;
}

export class StickerQueue {
  private _q: Offer[] = [];
  private _lastAt = Number.NEGATIVE_INFINITY;
  private _lastPraiseAt = Number.NEGATIVE_INFINITY;

  /** `kind` has been earned at `now` (a kind already waiting is not queued twice: its wait starts again). */
  offer(kind: StickerKind, now: number): void {
    this._q = this._q.filter((o) => o.kind !== kind);
    // A wave without a miss is the stone with a shout: one replaces the other.
    if (kind === 'wow') this._q = this._q.filter((o) => o.kind !== 'stone');
    if (kind === 'stone' && this._q.some((o) => o.kind === 'wow')) return;
    this._q.push({ kind, at: now });
  }

  /** The sticker to show at `now`, or null; `busy` when the stage is taken or a sticker is already up. Stale offers are dropped. */
  take(now: number, busy: boolean): StickerKind | null {
    this._q = this._q.filter((o) => now - o.at <= STICKERS[o.kind].waitMs);
    if (busy || now - this._lastAt < STICKER.gapMs) return null;
    const ok = (o: Offer): boolean =>
      !STICKERS[o.kind].praise || now - this._lastPraiseAt >= STICKER.praiseGapMs;
    const pick = this._q
      .filter(ok)
      .sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind))[0];
    if (!pick) return null;
    this._q = this._q.filter((o) => o !== pick);
    this._lastAt = now;
    if (STICKERS[pick.kind].praise) this._lastPraiseAt = now;
    return pick.kind;
  }

  /** How many wait (tests and the debug read-out). */
  get waiting(): number {
    return this._q.length;
  }
}

/** What makes the stage too busy for a sticker this frame. */
export interface StageFacts {
  /** ms since this world began. */
  readonly worldMs: number;
  /** ms since a chain link's counter last showed. */
  readonly sinceLinkMs: number;
  /** The cold open, the win, the gloat, a knock-out: anything that owns the screen. */
  readonly moment: boolean;
  /** A villain's warning: his arrival, or a bomb aimed at Granny in the air. */
  readonly warning: boolean;
  /** The unlock moment: READY, the present, the catch. */
  readonly unlock: boolean;
  /** A sticker is on screen. */
  readonly showing: boolean;
}

/** Whether a sticker may begin now. */
export function stageBusy(f: StageFacts): boolean {
  return (
    f.showing ||
    f.moment ||
    f.warning ||
    f.unlock ||
    f.worldMs < STICKER.worldQuietMs ||
    f.sinceLinkMs < STICKER.afterChainMs
  );
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/**
 * Where a sticker `h` px tall stands: `downShare` of the way down the play area (from the HUD's bottom
 * to the play line), on the side away from the aim. Null when even there it would come within
 * `aimClearPx` of the reticle (it is then dropped, never put over the aim).
 */
export function stickerSpot(
  v: { readonly left: number; readonly right: number },
  hudBottom: number,
  playLine: number,
  aim: Pt,
  h: number,
): Pt | null {
  const cx = (v.left + v.right) / 2;
  const w = v.right - v.left;
  const y = hudBottom + (playLine - hudBottom) * STICKER.downShare + h / 2;
  const x = aim.x < cx ? cx + w * STICKER.sideShare : cx - w * STICKER.sideShare;
  const clear = STICKER.aimClearPx + h / 2;
  return Math.hypot(x - aim.x, y - aim.y) < clear ? null : { x, y };
}

/** Letters in a sticker's word (the owner's rule: at most five). */
export function wordLetters(word: string): number {
  return (word.match(/[A-Z]/gi) ?? []).length;
}

/**
 * A sticker's spring as it lands, `k` 0..1 through its way in: its scale rises from `from` past 1 and
 * settles on 1 (a damped bounce), and it turns from a swing the other way onto its `tilt`. Pure.
 */
export function stickerSpring(k: number, from: number, tilt: number): { s: number; rot: number } {
  const u = Math.max(0, Math.min(1, k));
  // A damped cosine: 1 at the start, exactly 0 at the end.
  const wave = (d: number, w: number): number =>
    Math.exp(-d * u) * Math.cos(w * u) - Math.exp(-d) * Math.cos(w) * u;
  return { s: 1 - (1 - from) * wave(4.5, 11), rot: tilt - tilt * 4 * wave(5, 9) };
}

/** Colour `a` mixed `share` of the way to `b` (0xRRGGBB). */
export function mix(a: number, b: number, share: number): number {
  const ch = (c: number, s: number): number => (c >> s) & 0xff;
  const m = (s: number): number => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * share);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}

/** `x` moved, if it must be, so something `half` px either side of it stays `margin` px inside `left`..`right`. */
export function keepInside(
  x: number,
  half: number,
  left: number,
  right: number,
  margin: number,
): number {
  const lo = left + margin + half;
  const hi = right - margin - half;
  return lo > hi ? (left + right) / 2 : Math.max(lo, Math.min(hi, x));
}

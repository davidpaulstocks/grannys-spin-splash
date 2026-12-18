/**
 * The Concert's first-purchase teacher. Each refresh the buy bar tells it which kinds are ready
 * (on offer, affordable, early enough to teach); after a moment of readiness the painted hand taps
 * that kind's button, again and again (a rest between) until the player has bought that kind once. Buying the kind (before or after the hand came)
 * counts it as done and stops the hand; the first musician then flies from the button into the
 * ghost ring. The hand never takes a press; it gives up on its own and comes again until the kind has been bought.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import type { BuyKind } from '../buyOffers';
import { playFlight } from './TeachFlight';
import { TeachHand } from './TeachHand';
import { TEACH_GIVE_UP_MS } from './teach.data';
import { advanceReady, teachNow, withDone, type ReadyFor, type TeachInput } from './teachRules';

interface Point {
  x: number;
  y: number;
}

/** What the buy bar hands over each refresh. */
export interface TeachFrame {
  readonly ready: TeachInput['ready'];
  readonly blocked: boolean;
  readonly pointOf: (kind: BuyKind) => Point | null;
}

export class Teacher {
  private _readyFor: ReadyFor = { seat: 0, blaster: 0, helper: 0 };
  private _done: readonly string[];
  private _hand: TeachHand | null = null;
  private _kind: BuyKind | null = null;
  private _since = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    this._done = saveManager.load().teachDone;
  }

  /** The kind being taught now, or null. */
  get teaching(): BuyKind | null {
    return this._kind;
  }

  /** One refresh, `deltaMs` since the last. */
  refresh(frame: TeachFrame, deltaMs: number): void {
    const input: TeachInput = { done: this._done, ready: frame.ready, blocked: frame.blocked };
    if (this._kind) {
      this._since += deltaMs;
      const gone = frame.blocked || !frame.ready[this._kind] || this._since > TEACH_GIVE_UP_MS;
      if (gone) this._stop();
      return;
    }
    this._readyFor = advanceReady(this._readyFor, input, deltaMs);
    const kind = teachNow(input, this._readyFor);
    if (!kind) return;
    this._kind = kind;
    this._since = 0;
    this._hand = new TeachHand(this._scene, () => frame.pointOf(kind), kind === 'blaster');
  }

  /**
   * A purchase was made. The kind counts as taught; a first musician (while the hand was up or
   * not) flies sparkles from the button into the ghost's ring when the player had been taught.
   */
  bought(
    kind: BuyKind,
    flight: { from: Point; to: Point; pictureKey: string | null } | null,
  ): void {
    // The first purchase of a kind counts as taught whether or not the hand was up at that moment.
    const taught = !this._done.includes(kind);
    if (this._kind === kind) this._stop();
    this._mark(kind);
    if (taught && flight) playFlight(this._scene, flight.from, flight.to, flight.pictureKey);
  }

  /** Frees the hand (the bar is going away). */
  destroy(): void {
    this._stop();
  }

  private _stop(): void {
    this._hand?.stop();
    this._hand = null;
    this._kind = null;
    this._readyFor = { seat: 0, blaster: 0, helper: 0 };
  }

  private _mark(kind: BuyKind): void {
    if (this._done.includes(kind)) return;
    this._done = withDone(this._done, kind);
    const save = saveManager.load();
    saveManager.save({ ...save, teachDone: [...this._done] });
  }
}

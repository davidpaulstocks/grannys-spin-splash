/**
 * What the buy bar uses to teach and to invite: the first-purchase hand and the faint sparkle line
 * between an affordable ghost seat and its corner button (finger mode). One call a refresh, one
 * after a purchase; everything else is in this folder.
 */

import type Phaser from 'phaser';

import type { BuyKind, BuyOffers } from '../buyOffers';
import type { BuyBarShown } from '../concertRules';
import { SparkleLine } from './SparkleLine';
import { Teacher } from './Teacher';
import { readyKinds } from './teachRules';

interface Point {
  x: number;
  y: number;
}

/** What the bar knows at a refresh. */
export interface TeachContext {
  readonly offers: BuyOffers;
  readonly shown: BuyBarShown;
  readonly coins: number;
  readonly busy: boolean;
  readonly seated: number;
  readonly helperLevel: number;
  /** A climax or a ride is under way: no hand. */
  readonly blocked: boolean;
  readonly mouse: boolean;
  /** Where a press for a kind lands now (its button, the ghost, the rig or the bubble); null when it is not there. */
  readonly pointOf: (kind: BuyKind) => Point | null;
  /** The ghost seat's place and, in finger mode, the corner button that buys the same musician. */
  readonly ghost: Point | null;
  readonly seatButton: Point | null;
}

export class BuyTeaching {
  private readonly _teacher: Teacher;
  private readonly _line: SparkleLine;
  private _at: number;

  constructor(private readonly _scene: Phaser.Scene) {
    this._teacher = new Teacher(_scene);
    this._line = new SparkleLine(_scene);
    this._at = _scene.time.now;
  }

  /** One bar refresh. */
  refresh(c: TeachContext): void {
    const now = this._scene.time.now;
    const delta = Math.min(500, now - this._at);
    this._at = now;
    const ready = readyKinds(c);
    this._teacher.refresh({ ready, blocked: c.blocked, pointOf: c.pointOf }, delta);
    const invite = ready.seat && !c.mouse;
    this._line.set(invite ? c.ghost : null, invite ? c.seatButton : null);
  }

  /** A purchase was made; a first musician flies from `from` into the ghost's ring at `to`. */
  bought(kind: BuyKind, from: Point | null, to: Point | null, picture: string | null): void {
    const flight = kind === 'seat' && from && to ? { from, to, pictureKey: picture } : null;
    this._teacher.bought(kind, flight);
  }

  /** Takes it all away. */
  destroy(): void {
    this._teacher.destroy();
    this._line.destroy();
  }
}

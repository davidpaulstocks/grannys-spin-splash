/**
 * What the buy bar uses to teach: the first-purchase hand, which presses the ghost seat or the
 * blaster in Granny's hands. One call a refresh, one after a purchase; everything else is in this folder.
 */

import type Phaser from 'phaser';

import type { BuyKind, BuyOffers } from '../buyOffers';
import type { BuyBarShown } from '../concertRules';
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
  /** A climax or a ride is under way: no hand. */
  readonly blocked: boolean;
  /** Where a press for a kind lands now (the ghost seat or the rig); null when it is not there. */
  readonly pointOf: (kind: BuyKind) => Point | null;
}

export class BuyTeaching {
  private readonly _teacher: Teacher;
  private _at: number;

  constructor(private readonly _scene: Phaser.Scene) {
    this._teacher = new Teacher(_scene);
    this._at = _scene.time.now;
  }

  /** One bar refresh. */
  refresh(c: TeachContext): void {
    const now = this._scene.time.now;
    const delta = Math.min(500, now - this._at);
    this._at = now;
    const ready = readyKinds(c);
    this._teacher.refresh({ ready, blocked: c.blocked, pointOf: c.pointOf }, delta);
  }

  /** A purchase was made; a first musician flies from `from` into the ghost's ring at `to`. */
  bought(kind: BuyKind, from: Point | null, to: Point | null, picture: string | null): void {
    const flight = kind === 'seat' && from && to ? { from, to, pictureKey: picture } : null;
    this._teacher.bought(kind, flight);
  }

  /** Takes it all away. */
  destroy(): void {
    this._teacher.destroy();
  }
}

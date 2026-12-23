/** Granny's hearts (no Phaser): whole hearts and 1.5 s of mercy after a hit. One rule: only what the villain throws can take one. */

import { HEALTH } from './jeopardy.data';

/** What a hit did: nothing (mercy), took a heart, or took the last. */
export type HitResult = 'mercy' | 'hit' | 'ko';
/** What a heart pickup did: a heart back, or nothing (she was full). */
export type HealResult = 'heart' | 'none';

export class GrannyHealth {
  hearts: number;
  max: number;
  /** Mercy left, ms. */
  mercyMs = 0;

  constructor(hearts: number = HEALTH.hearts, max: number = HEALTH.hearts) {
    this.max = max;
    this.hearts = Math.min(max, Math.max(1, hearts));
  }

  /** True while a hit cannot hurt. */
  get invincible(): boolean {
    return this.mercyMs > 0;
  }

  /** A thrown thing landed on her. */
  hit(): HitResult {
    if (this.mercyMs > 0) return 'mercy';
    this.hearts = Math.max(0, this.hearts - 1);
    if (this.hearts === 0) return 'ko';
    this.mercyMs = HEALTH.mercyMs;
    return 'hit';
  }

  /** A heart was hit: one back (nothing when she is already full). */
  heal(): HealResult {
    if (this.hearts >= this.max) return 'none';
    this.hearts++;
    return 'heart';
  }

  /** Full hearts (a retry or a revive). */
  refill(): void {
    this.hearts = this.max;
    this.mercyMs = 0;
  }

  /** The fourth, gentle slot: it comes filled. */
  growSlot(): void {
    if (this.max >= HEALTH.gentleHearts) return;
    this.max = HEALTH.gentleHearts;
    if (this.hearts > 0) this.hearts++;
  }

  /** A new world: topped up to at least `floor`, the mercy as it was. */
  arrive(floor: number): void {
    this.hearts = Math.min(this.max, Math.max(this.hearts, floor));
  }

  /** `dtMs` of real time passed. */
  update(dtMs: number): void {
    this.mercyMs = Math.max(0, this.mercyMs - dtMs);
  }
}

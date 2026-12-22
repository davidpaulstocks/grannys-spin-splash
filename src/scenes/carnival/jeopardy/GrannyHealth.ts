/** Granny's hearts (no Phaser): whole hearts, a bubble shield, 1.5 s of mercy after a hit. */

import { HEALTH } from './jeopardy.data';

/** What a hit did: nothing (mercy), popped the shield, took a heart, or took the last. */
export type HitResult = 'mercy' | 'shield' | 'hit' | 'ko';
/** What a heart pickup did: a heart back, a shield (she was full), or nothing (full and shielded). */
export type HealResult = 'heart' | 'shield' | 'none';

export class GrannyHealth {
  hearts: number;
  max: number;
  shield = false;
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
    if (this.shield) {
      this.shield = false;
      this.mercyMs = HEALTH.mercyMs;
      return 'shield';
    }
    this.hearts = Math.max(0, this.hearts - 1);
    if (this.hearts === 0) return 'ko';
    this.mercyMs = HEALTH.mercyMs;
    return 'hit';
  }

  /** A heart was hit: one back, or a shield when she is already full. */
  heal(): HealResult {
    if (this.hearts < this.max) {
      this.hearts++;
      return 'heart';
    }
    if (!this.shield) {
      this.shield = true;
      return 'shield';
    }
    return 'none';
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

  /** A new world: topped up to at least `floor`, the mercy and the shield as they were. */
  arrive(floor: number): void {
    this.hearts = Math.min(this.max, Math.max(this.hearts, floor));
  }

  /** `dtMs` of real time passed. */
  update(dtMs: number): void {
    this.mercyMs = Math.max(0, this.mercyMs - dtMs);
  }
}

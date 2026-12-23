/** `window.__jeopDebug` (test-link builds): read and drive the jeopardy from a browser console. */

import { view } from '../../../utils/view';
import type { DamageFeel } from './DamageFeel';
import type { Jeopardy } from './Jeopardy';
import type { JeopardyHost } from './jeopardyHost';

export interface JeopDebug {
  state(): Record<string, number | boolean | string>;
  setHearts(n: number): void;
  hit(): void;
  ko(): void;
  heart(): boolean;
  /** Hits the first balloon or spilt coin with a bolt. */
  pop(): boolean;
  /** What the next rewarded video does: true shown, false not shown, null the real path. */
  ad(result: boolean | null): void;
  /** A minion lands on Granny now (the slam and, when she can be hurt, the hit). */
  slam(): void;
  /** Throws one real aimed missile at Granny from the top of the stage (a villain must be up); false when there is none. */
  minion(speed?: number): boolean;
  /** What the damage feel is doing now: trauma, the red's alpha, what is looming. */
  feel(): Record<string, number | string | boolean>;
}

/** The private parts the test hooks reach for (only here: nothing in the game reads them this way). */
interface Inner {
  _fx: { feel: DamageFeel };
  _h: JeopardyHost;
}
interface MissilePool {
  launch(x: number, y: number, vx: number, vy: number, aimed?: boolean): void;
}
/** A test minion starts this far under the top edge and falls this fast, px and px/s. */
const MINION_FROM_PX = 140;
const MINION_SPEED = 420;

export function installJeopDebug(j: Jeopardy, spawn: () => boolean): void {
  const inner = j as unknown as Inner;
  const api: JeopDebug = {
    state: () => ({
      hearts: j.health.hearts,
      max: j.health.max,
      shield: j.health.shield,
      mercyMs: j.health.mercyMs,
      ko: j.ko.phase,
      koInWorld: j.carry.koInWorld,
      gentle: j.carry.gentle,
      adUsed: j.carry.adUsed,
      balloons: j.floaters.count('heart'),
      spill: j.floaters.count('coin'),
      world: j.world,
    }),
    setHearts: (n) => {
      j.health.hearts = Math.max(1, Math.min(j.health.max, n));
    },
    hit: () => {
      j.health.mercyMs = 0;
      j.hurt();
    },
    ko: () => {
      j.health.hearts = 1;
      j.health.mercyMs = 0;
      j.health.shield = false;
      j.hurt();
    },
    heart: spawn,
    pop: () => {
      const h = j.hittables()[0];
      if (!h) return false;
      (h.ref as { hitAt(x: number, y: number): void }).hitAt(h.x, h.y);
      return true;
    },
    ad: (r) => {
      j.forceAd = r;
    },
    slam: () => j.missileLanded(j.grannyX(), true),
    minion: (speed = MINION_SPEED) => {
      const boss = inner._h.boss();
      if (!boss || boss.state !== 'fight') return false;
      (boss as unknown as { pool: MissilePool }).pool.launch(
        j.grannyX(),
        view.top + MINION_FROM_PX,
        0,
        speed,
        true,
      );
      return true;
    },
    feel: () => inner._fx.feel.state(),
  };
  (window as unknown as { __jeopDebug?: JeopDebug }).__jeopDebug = api;
}

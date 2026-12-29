/** `window.__jeopDebug` (test-link builds): read and drive the jeopardy from a browser console. */

import { view } from '../../../utils/view';
import { FLOOR_UP_PX } from '../ammo/ammoRules';
import type { FlightSpec } from '../ammo/ammo.types';
import { playBottom } from '../playArea';
import type { DamageFeel } from './DamageFeel';
import type { Jeopardy } from './Jeopardy';
import type { JeopardyHost } from './jeopardyHost';
import { setDebugHook } from '../../../utils/debugHook';

export interface JeopDebug {
  state(): Record<string, number | boolean | string>;
  setHearts(n: number): void;
  hit(): void;
  ko(): void;
  heart(): boolean;
  /** Hits the heart balloon with a bolt. */
  pop(): boolean;
  /** What the next rewarded video does: true shown, false not shown, null the real path. */
  ad(result: boolean | null): void;
  /** A minion lands on Granny now (the slam and, when she can be hurt, the hit). */
  slam(): void;
  /** Throws one real aimed missile at Granny from the top of the stage (a villain must be up); false when there is none. */
  minion(warnS?: number): boolean;
  /** What the damage feel is doing now: trauma, the red's alpha, what is looming. */
  feel(): Record<string, number | string | boolean>;
}

/** The private parts the test hooks reach for (only here: nothing in the game reads them this way). */
interface Inner {
  _fx: { feel: DamageFeel };
  _hud: { set(hearts: number, max: number): void };
  _h: JeopardyHost;
}
interface MissilePool {
  launch(flight: FlightSpec, zone: boolean): boolean;
}
/** A test minion's warning (leaving the villain to crossing the play line), s. */
const MINION_WARN_S = 1.2;

export function installJeopDebug(j: Jeopardy, spawn: () => boolean): void {
  const inner = j as unknown as Inner;
  const api: JeopDebug = {
    state: () => ({
      hearts: j.health.hearts,
      max: j.health.max,
      mercyMs: j.health.mercyMs,
      ko: j.ko.phase,
      koInWorld: j.carry.koInWorld,
      gentle: j.carry.gentle,
      adUsed: j.carry.adUsed,
      balloons: j.floaters.count('heart'),
      world: j.world,
      mercyUsed: j.mercy.usedNow,
    }),
    setHearts: (n) => {
      j.health.hearts = Math.max(1, Math.min(j.health.max, n));
      inner._hud.set(j.health.hearts, j.health.max);
    },
    hit: () => {
      j.health.mercyMs = 0;
      j.hurt();
    },
    ko: () => {
      j.health.hearts = 1;
      j.health.mercyMs = 0;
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
    minion: (warnS = MINION_WARN_S) => {
      const boss = inner._h.boss();
      if (!boss || boss.state !== 'fight') return false;
      const to = { x: j.grannyX(), y: view.bottom - FLOOR_UP_PX };
      const from = { x: boss.target.x, y: boss.target.y };
      const entry = { x: to.x + 30, y: playBottom() };
      const flight: FlightSpec = {
        from,
        via: { x: (from.x + entry.x) / 2, y: from.y + 30 },
        entry,
        to,
        warnS,
        diveS: 0.45,
        aimed: true,
        reachPx: 0,
        side: 1,
        seed: 0,
      };
      return (boss as unknown as { pool: MissilePool }).pool.launch(flight, false);
    },
    feel: () => inner._fx.feel.state(),
  };
  setDebugHook('__jeopDebug', api);
}

/**
 * Dev-only, pure: the scripted player of the PFT gate (docs/PFT_PASS_PLAN_2026-12-24.md P9) and the
 * hold conditions a report is judged by. No Phaser, no page: unit-tested (`tests/unit/pftGateRules.test.ts`).
 */

/** A scripted player. */
export interface GateProfile {
  readonly name: 'casual' | 'child' | 'strong';
  /** A throw this often, ms. */
  readonly everyMs: number;
  /** The share of throws aimed at something (a creature, the boss's weak point); the rest go into the open. */
  readonly onTarget: number;
  /** A pause this long every `pauseEveryMs` (the hands come off the screen). */
  readonly pauseMs: number;
  readonly pauseEveryMs: number;
}

/** The plan's casual player: a throw every 1.2 s, 65% on something, a pause every 20 s. */
export const CASUAL: GateProfile = {
  name: 'casual',
  everyMs: 1200,
  onTarget: 0.65,
  pauseMs: 2500,
  pauseEveryMs: 20000,
};

/** The child-lob profile: a throw every 1.8 s, half on target, a pause every 20 s. */
export const CHILD: GateProfile = {
  name: 'child',
  everyMs: 1800,
  onTarget: 0.5,
  pauseMs: 2500,
  pauseEveryMs: 20000,
};

/** A good player: about two throws a second, nearly all on target, hardly a pause (the economy check, `tools/reward-check/bank.mjs`). */
export const STRONG: GateProfile = {
  name: 'strong',
  everyMs: 550,
  onTarget: 0.9,
  pauseMs: 800,
  pauseEveryMs: 30000,
};

/** Seeded random numbers (mulberry32), so a run is repeatable. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Whether the player has their hands off the screen at game time `tMs`. */
export function paused(p: GateProfile, tMs: number): boolean {
  const cycle = p.pauseEveryMs + p.pauseMs;
  return tMs % cycle >= p.pauseEveryMs;
}

/** What one 100 ms tick of the player does. */
export function wantsThrow(p: GateProfile, tMs: number, lastThrowMs: number): boolean {
  return !paused(p, tMs) && tMs - lastThrowMs >= p.everyMs;
}

/** One frame of observation, as the page records it. */
export interface GateTick {
  readonly t: number;
  readonly place: string;
  readonly wave: number;
  readonly targets: number;
  readonly boss: boolean;
  readonly coldOpen: boolean;
  readonly mode: string;
  readonly launcher: string;
  readonly hearts: number | null;
  readonly locks: number;
  readonly loading: boolean;
  /** The boss's health, 0 to 1 (absent with no boss), and whether a launcher is lent (P4). */
  readonly bossHp?: number;
  readonly lent?: boolean;
}

/** A stretch with nothing on the wall to shoot. */
export interface Gap {
  readonly fromS: number;
  readonly ms: number;
  readonly place: string;
  readonly wave: number;
}

/**
 * Every run of ticks with no target while play is live: a world is loading, a cold open holds the stage,
 * the boss is out or the results show: none of those count (the plan excludes cold open, card, win and load).
 */
export function findGaps(ticks: readonly GateTick[], tickMs: number): Gap[] {
  const gaps: Gap[] = [];
  let start: GateTick | null = null;
  let n = 0;
  const close = (): void => {
    if (start && n > 0)
      gaps.push({ fromS: start.t, ms: n * tickMs, place: start.place, wave: start.wave });
    start = null;
    n = 0;
  };
  for (const k of ticks) {
    const counts = !k.loading && !k.coldOpen && !k.boss && k.mode === 'play' && k.targets === 0;
    if (counts) {
      if (!start) start = k;
      n++;
    } else close();
  }
  close();
  return gaps;
}

/** What a report must show (plan section 4, "Do not start the fit test if"), judged on the casual profile. */
export interface GateReport {
  readonly bossStartS: readonly { place: string; s: number }[];
  readonly bossLengthS: readonly { place: string; s: number }[];
  readonly longestGapMs: number;
  readonly launchersAtS: readonly { s: number; id: string }[];
  readonly knockOutInWorld1: boolean;
  readonly errors: readonly string[];
}

export interface Hold {
  readonly id: string;
  readonly text: string;
  readonly pass: boolean;
  readonly seen: string;
}

/** The hold conditions of the plan's section 4: any false one stops the fit test. */
export function holds(r: GateReport): Hold[] {
  const b1 = r.bossStartS[0];
  const l1 = r.bossLengthS[0];
  const at190 = new Set(r.launchersAtS.filter((l) => l.s <= 190).map((l) => l.id)).size;
  return [
    {
      id: 'boss1-start',
      text: 'boss 1 is met by 42 s',
      pass: b1 !== undefined && b1.s <= 42,
      seen: b1 ? `${b1.s.toFixed(1)} s` : 'never',
    },
    {
      id: 'boss1-length',
      text: 'boss 1 is beaten within 65 s of meeting him',
      pass: l1 !== undefined && l1.s <= 65,
      seen: l1 ? `${l1.s.toFixed(1)} s` : 'never beaten',
    },
    {
      id: 'gap',
      text: 'no gap with nothing to shoot over 1.5 s',
      pass: r.longestGapMs <= 1500,
      seen: `${r.longestGapMs} ms`,
    },
    {
      id: 'launchers',
      text: 'five launchers by 190 s',
      pass: at190 >= 5,
      seen: `${at190}`,
    },
    {
      id: 'knockout',
      text: 'no knock-out in world 1',
      pass: !r.knockOutInWorld1,
      seen: r.knockOutInWorld1 ? 'knocked out' : 'none',
    },
    {
      id: 'errors',
      text: 'no console error',
      pass: r.errors.length === 0,
      seen: `${r.errors.length}`,
    },
  ];
}

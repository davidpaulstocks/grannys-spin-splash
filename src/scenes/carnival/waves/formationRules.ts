/**
 * Formations (pure, unit-tested; docs/CARNIVAL_VERB_DESIGN.md "Adopted"): with Chain Splash the
 * creatures of a wave come in tight groups that move as one, so a chain is easy to set up, and the
 * group's shape suits the launcher in Granny's hands: rows for a bomb or a fan of bombs, a line
 * up the stage for a piercer, a crowd for a puddle or a big lob.
 */

import type { LauncherId } from '../launchers/launcher.types';

export type FormShape = 'row' | 'column' | 'cluster';

export interface Formation {
  readonly shape: FormShape;
  /** How many creatures arrive together (1: nobody is grouped). */
  readonly size: number;
  /** The gap between two neighbours' centres, in creature sizes. */
  readonly spacing: number;
}

/** No grouping: every creature comes by itself (Chain Splash off). */
export const SOLO: Formation = { shape: 'row', size: 1, spacing: 1 };

interface Row {
  readonly shape: FormShape;
  /** Group size sideways and upright (a phone's stage is narrower, and its chain shorter). */
  readonly wide: number;
  readonly tall: number;
  readonly spacing: number;
}

/** The group a wave brings for each kind of launcher. No group is longer than the chain's cap for that view. */
export const FORMATION_BY_LAUNCHER: Readonly<Record<LauncherId, Row>> = {
  // One bomb, one row: hit any of them and the splash runs along it.
  bomb: { shape: 'row', wide: 4, tall: 3, spacing: 1.05 },
  // A big slow lob wants a crowd to land in.
  lobber: { shape: 'cluster', wide: 5, tall: 4, spacing: 0.95 },
  // Three bombs in a fan: a long row, so each bomb finds its own part of it.
  triple: { shape: 'row', wide: 5, tall: 4, spacing: 1.05 },
  // A bomb that hops on: a looser row, the hops do the joining.
  bouncer: { shape: 'row', wide: 4, tall: 3, spacing: 1.3 },
  // A bomb that goes straight through: a line up the stage, in its path.
  piercer: { shape: 'column', wide: 3, tall: 4, spacing: 1.05 },
  // A puddle soaks whatever stands in it: a crowd.
  puddle: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  // Quick small bombs: small rows, and more of them.
  rapid: { shape: 'row', wide: 3, tall: 3, spacing: 1.05 },
  // A wide splash: a wide row.
  wide: { shape: 'row', wide: 5, tall: 4, spacing: 1.15 },
  // The `pay` arm's payloads, asked for only with the arm on (`formations.ts`).
  volley: { shape: 'row', wide: 5, tall: 4, spacing: 1.05 },
  cluster: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  roller: { shape: 'column', wide: 3, tall: 4, spacing: 1.05 },
  mega: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  // Phase 2: darts want creatures spread out, a geyser a line up the stage, a sticky blob a crowd, a
  // boomerang a loose row its loop can sweep.
  seeker: { shape: 'row', wide: 5, tall: 4, spacing: 1.3 },
  geyser: { shape: 'column', wide: 3, tall: 4, spacing: 1.05 },
  sticky: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  boomerang: { shape: 'row', wide: 5, tall: 4, spacing: 1.15 },
  // The last launcher's row of small clusters wants the biggest crowd.
  macaron: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  // Phase 3: rain, freeze and vortex want a crowd; a wave a long row; a pinball and a bola a loose row.
  rain: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  pinball: { shape: 'row', wide: 5, tall: 4, spacing: 1.3 },
  wave: { shape: 'row', wide: 7, tall: 5, spacing: 1.1 },
  bola: { shape: 'row', wide: 5, tall: 4, spacing: 1.05 },
  freeze: { shape: 'cluster', wide: 6, tall: 5, spacing: 0.95 },
  vortex: { shape: 'cluster', wide: 6, tall: 5, spacing: 1.1 },
};

/** The group for launcher `id` in an upright or a sideways view. */
export function formationFor(id: LauncherId, portrait: boolean): Formation {
  const row = FORMATION_BY_LAUNCHER[id];
  return { shape: row.shape, size: portrait ? row.tall : row.wide, spacing: row.spacing };
}

/** Which creatures can lead or join a group: the ordinary one-splash kinds (a treat, a thief, a blocker, a giant, anything tough or shielded and the band keep to themselves). */
export function formable(kind: string, hp: number, shield: number): boolean {
  return (kind === 'plain' || kind === 'baddie') && hp <= 1 && shield <= 0;
}

/** 0, 1, -1, 2, -2...: members fanning out to both sides of the leader. */
function fan(k: number): number {
  return k === 0 ? 0 : (k % 2 === 1 ? 1 : -1) * Math.ceil(k / 2);
}

/** The crowd's places, as (behind, across) steps from the leader: two staggered ranks. */
const CROWD: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.87, 0.5],
  [0.87, -0.5],
  [0, 1],
  [0, -1],
  [1.74, 0],
  [0.87, 1.5],
  [0.87, -1.5],
];

/**
 * Where member `k` (0 is the leader) stands from the leader, in creature sizes. `travel` is the way
 * the leader moves (the signs of its speed): one that crosses the stage is followed along its path,
 * one that rises or drops in place is flanked. A row is always a line across the screen and a column
 * a line up it, so each suits its launcher whichever way the creatures travel.
 */
export function slotOffset(
  f: Formation,
  k: number,
  travel: { readonly x: number; readonly y: number },
): { dx: number; dy: number } {
  const sideways = travel.x !== 0;
  const back = sideways
    ? { x: -Math.sign(travel.x), y: 0 }
    : { x: 0, y: -Math.sign(travel.y) || 1 };
  const across = sideways ? { x: 0, y: 1 } : { x: 1, y: 0 };
  let b = 0;
  let a = 0;
  if (f.shape === 'cluster') {
    const p = CROWD[k % CROWD.length] ?? [0, 0];
    b = p[0];
    a = p[1];
  } else if ((f.shape === 'row') === sideways) b = k;
  else a = fan(k);
  return {
    dx: (back.x * b + across.x * a) * f.spacing,
    dy: (back.y * b + across.y * a) * f.spacing,
  };
}

/** A grouped wave throws this many times its plain count: one splash pops a whole group, so a wave of the plain count was over in two or three shots. */
export const GROUP_QUOTA_SCALE = 1.5;

/** How many a wave throws when they come in groups of `group`: more of them, and always whole groups. */
export function groupedQuota(quota: number, group: number): number {
  if (group <= 1) return quota;
  return Math.ceil((quota * GROUP_QUOTA_SCALE) / group) * group;
}

/** A group is hurried onto the stage at this speed, px a second, until its last member is in (so the whole formation is there to be splashed within about a second), and never for longer than this, s. */
export const USHER = { pxPerS: 520, maxS: 1.6 } as const;

/** Whether a member at `pos` along the travel axis, `half` its half-size, is wholly on a stage running from `lo` to `hi`. */
export function onStageAlong(pos: number, half: number, lo: number, hi: number): boolean {
  return pos - half >= lo && pos + half <= hi;
}

/**
 * A wave's throws, re-timed so that each group of `group` arrives together, when its first member
 * was due: only the bunching changes, never the count or the order.
 */
export function groupSchedule(times: readonly number[], group: number): number[] {
  if (group <= 1) return [...times];
  return times.map((_, i) => times[Math.floor(i / group) * group] ?? 0);
}

/**
 * The four payloads built behind the `pay` arm as archetype rows (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.5): thrown only with `?arm=pay:on`, so with the arm off no launcher ever reads them. What
 * each does beyond these numbers lives beside it in this folder (volley.ts, cluster.ts, roller.ts, mega.ts).
 */

import type { Archetype } from '../launcher.types';

const QUIET: Omit<Archetype, 'id' | 'label'> = {
  pullScale: 1,
  rangeCurve: 1.8,
  drawMs: 0,
  speed: 1,
  size: 1,
  fan: 1,
  fanStep: 0,
  burst: 1,
  burstGapMs: 0,
  splash: 0,
  bounces: 0,
  pierce: 0,
  puddleS: 0,
  puddleR: 0,
  shake: 0,
};

export const PAY_ARCHETYPES = {
  // A row of small balloons landing one after another across the aimed spot.
  volley: { ...QUIET, id: 'volley', label: 'Volley', drawMs: 200, speed: 0.9, size: 0.72 },
  // One balloon with a small splash that bursts into hopping bomblets where it lands.
  cluster: {
    ...QUIET,
    id: 'cluster',
    label: 'Cluster',
    pullScale: 1.05,
    rangeCurve: 1.9,
    drawMs: 300,
    speed: 0.85,
    size: 1.2,
    splash: 60,
    shake: 2,
  },
  // Lands a third of the way and bowls on up the line; its splash is where it stops.
  roller: {
    ...QUIET,
    id: 'roller',
    label: 'Roller',
    pullScale: 1.05,
    drawMs: 200,
    size: 1.2,
    splash: 55,
    shake: 1,
  },
  // One huge balloon that hangs in the air: the biggest splash and the biggest thump.
  mega: {
    ...QUIET,
    id: 'mega',
    label: 'Mega',
    pullScale: 1.2,
    rangeCurve: 2,
    drawMs: 650,
    speed: 0.6,
    size: 2,
    splash: 220,
    shake: 9,
  },
} as const satisfies Record<'volley' | 'cluster' | 'roller' | 'mega', Archetype>;

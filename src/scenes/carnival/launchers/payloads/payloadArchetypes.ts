/**
 * The eight payloads built behind the `pay` arm as archetype rows (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.5): thrown only with `?arm=pay:on`, so with the arm off no launcher ever reads them. What
 * each does beyond these numbers lives beside it in this folder (volley.ts, cluster.ts, roller.ts,
 * mega.ts; seeker.ts, GeyserFx.ts, StickyFx.ts, boomerang.ts).
 */

import type { Archetype, LauncherId } from '../launcher.types';
import { MACARON } from './payload3.data';

/** Today's eight, whose rows live in `launcher.data.ts`. */
type BuiltId = 'bomb' | 'lobber' | 'triple' | 'bouncer' | 'piercer' | 'puddle' | 'rapid' | 'wide';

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
  // Phase 2 (payload2.data.ts). Slim darts, each with a creature of its own (their number by stage).
  seeker: { ...QUIET, id: 'seeker', label: 'Seeker', drawMs: 200, size: 0.85 },
  // A lob that burrows: its splash is the burst at the foot of the column, as wide as the wide's.
  geyser: {
    ...QUIET,
    id: 'geyser',
    label: 'Geyser',
    pullScale: 1.05,
    rangeCurve: 1.9,
    drawMs: 300,
    speed: 0.85,
    size: 1.1,
    splash: 165,
    shake: 3,
  },
  // A gloopy blob that stays where it lands, then pops on everything it caught.
  sticky: { ...QUIET, id: 'sticky', label: 'Sticky', drawMs: 250, speed: 0.9, size: 1.1, shake: 1 },
  // Out and home on a loop through everything, caught at the launcher.
  boomerang: { ...QUIET, id: 'boomerang', label: 'Boomerang', drawMs: 150, size: 1.15 },
  // Round 3, the last launcher's own: a volley whose every macaron bursts into small ones where it lands.
  macaron: {
    ...QUIET,
    id: 'macaron',
    label: 'Macaron',
    pullScale: 1.1,
    drawMs: 400,
    speed: 0.9,
    size: 0.9,
    splash: MACARON.splashPx,
    shake: 3,
  },
  // Phase 3 (round 4; payload4.data.ts): their areas are `areaPx`, set by `payGrowth.ts`.
  rain: { ...QUIET, id: 'rain', label: 'Rain', drawMs: 300, speed: 0.85, size: 1.1 },
  pinball: { ...QUIET, id: 'pinball', label: 'Pinball', drawMs: 150 },
  wave: { ...QUIET, id: 'wave', label: 'Wave', drawMs: 350, speed: 0.85, size: 1.1, shake: 3 },
  bola: { ...QUIET, id: 'bola', label: 'Bola', drawMs: 200 },
  freeze: { ...QUIET, id: 'freeze', label: 'Freeze', drawMs: 300, speed: 0.9, size: 1.1, shake: 1 },
  vortex: {
    ...QUIET,
    id: 'vortex',
    label: 'Vortex',
    drawMs: 350,
    speed: 0.85,
    size: 1.1,
    shake: 2,
  },
} as const satisfies Record<Exclude<LauncherId, BuiltId>, Archetype>;

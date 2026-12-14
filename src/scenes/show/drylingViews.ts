/**
 * What the Dry-lings on stage look like to the rest of the show (kept out of `ShowDrylings` so that
 * stays short): the console's list, where the hint hand may come, and what the menace treatment sees.
 */

import type { SmallDrylingKind } from '../../entities/dryling/dryling.data';
import type { VisitorAimPoint } from '../../entities/visitor/Visitor';
import type { Dryling } from './Dryling';
import type { DrylingHintTarget, ShowDryling } from './drylingTypes';
import type { MenaceSource } from './menace/menaceRules';

/** A badge hangs this far above a Dry-ling's body radius, px. */
const BADGE_GAP_PX = 40;

/** The Dry-lings on stage, small first, whichever are there. */
export interface LiveDrylings {
  readonly small: Dryling | null;
  readonly boss: Dryling | null;
  readonly kind: SmallDrylingKind;
}

/** For the console. */
export function liveList(l: LiveDrylings): ShowDryling[] {
  const out: ShowDryling[] = [];
  if (l.small) out.push({ kind: l.kind, x: l.small.x, y: l.small.y, health: l.small.health });
  if (l.boss) out.push({ kind: 'boss', x: l.boss.x, y: l.boss.y, health: l.boss.health });
  return out;
}

/** Where a hint hand may come: each Dry-ling not yet gone, with how long it has been out and whether it has had water. */
export function hintTargetsOf(l: LiveDrylings): DrylingHintTarget[] {
  const out: DrylingHintTarget[] = [];
  for (const [key, d] of [
    ['small', l.small],
    ['boss', l.boss],
  ] as const) {
    if (d && !d.gone) {
      out.push({ key, x: d.x, y: d.y, radius: d.hitRadius, ageMs: d.ageMs, touched: d.touched });
    }
  }
  return out;
}

/** What the menace treatment looks after: each Dry-ling not yet gone. */
export function menaceSourcesOf(l: LiveDrylings): MenaceSource[] {
  const out: MenaceSource[] = [];
  for (const [kind, d] of [
    ['small', l.small],
    ['boss', l.boss],
  ] as const) {
    if (d && !d.gone) {
      out.push({
        ref: d,
        kind,
        x: d.x,
        y: d.y,
        lift: d.hitRadius + BADGE_GAP_PX,
        landing: d.landing,
        health: Math.max(0, Math.min(1, d.health / d.spec.health)),
      });
    }
  }
  return out;
}

/** The aim may lock onto a Dry-ling out to this many times its body's radius where no instrument is under the pointer. */
const AIM_REACH_SCALE = 1.7;

/** Where the aim may lock onto a Dry-ling (a shot flies over the instruments to it). */
export function aimPointsOf(l: LiveDrylings): VisitorAimPoint[] {
  return [l.small, l.boss]
    .filter((x): x is Dryling => x !== null && !x.gone)
    .map((x) => ({ x: x.x, y: x.y, aimRadius: x.hitRadius, reach: x.hitRadius * AIM_REACH_SCALE }));
}

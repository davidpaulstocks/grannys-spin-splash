/**
 * Where a visitor goes: a cluster for a blocker, one instrument for a thief, a height for a treat.
 * Pure over the scene's spinners and the visitors already out.
 */

import { GAME_WIDTH } from '../../config';
import type { GunDef } from '../../entities/gun/gun.types';
import { shooHits } from '../../entities/granny/talents';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { pickCluster, type ClusterCandidate } from '../../entities/visitor/blockerCluster';
import type { PlacedSpec } from '../../entities/visitor/createVisitor';
import type { Visitor } from '../../entities/visitor/Visitor';
import type { VisitorDef } from '../../entities/visitor/visitor.types';
import type { RandomFn } from '../../entities/visitor/visitorSchedule';
import { BLOCKER, SITTER_HITS, VISIT_MOTION as M } from '../../entities/visitor/visitorTuning.data';
import type { GigDef } from '../../entities/world/gigs.data';
import { wallAreaFor } from '../../entities/world/wallBuilder';
import type { WorldDef } from '../../entities/world/world.types';

/** Treats fly in the top part of the wall only. */
const TREAT_HEIGHT_SHARE = 0.7;

/** What placing a visitor reads. */
export interface PlacementDeps {
  readonly world: WorldDef;
  readonly gig: GigDef;
  readonly gun: GunDef;
  readonly spinners: () => readonly Spinner[];
  readonly talents?: GrannyTalents;
}

/** Instruments nothing is sitting on or covering. */
function free(d: PlacementDeps, live: readonly Visitor[]): Spinner[] {
  const taken = new Set(live.flatMap((v) => v.occupied));
  return d.spinners().filter((s) => !s.silenced && !taken.has(s));
}

/** A spinning instrument for a thief: one at full speed if there is one, never one already taken. */
function pickHost(d: PlacementDeps, live: readonly Visitor[], random: RandomFn): Spinner | null {
  const open = free(d, live);
  const full = open.filter((s) => s.currentState === SpinnerState.FULL);
  const spinning = open.filter((s) => s.currentState !== SpinnerState.STOPPED);
  const pool = full.length > 0 ? full : spinning;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))] ?? null;
}

/** Decides where `def` goes, or null when there is nowhere. */
export function placeVisitor(
  d: PlacementDeps,
  def: VisitorDef,
  random: RandomFn,
  live: readonly Visitor[],
): PlacedSpec | null {
  const side = (): 1 | -1 => (random() < 0.5 ? 1 : -1);
  if (def.kind === 'sitter') {
    const host = pickHost(d, live, random);
    if (!host) return null;
    const tiers = Math.max(0, d.gun.tier - 1);
    const standard = Math.round(SITTER_HITS.base / (1 + SITTER_HITS.speedupPerTier * tiers));
    const hitsNeeded = shooHits(Math.max(SITTER_HITS.min, standard), d.talents);
    return { kind: 'sitter', spec: { def, dir: side(), host, hitsNeeded } };
  }
  if (def.kind === 'blocker') {
    const candidates: (ClusterCandidate & { spinner: Spinner })[] = free(d, live).map((s) => ({
      x: s.x,
      y: s.y,
      r: s.def.r * s.scaleX,
      spinning: s.currentState !== SpinnerState.STOPPED,
      spinner: s,
    }));
    const cluster = pickCluster(candidates, random);
    if (!cluster) return null;
    return {
      kind: 'blocker',
      spec: {
        def,
        dir: cluster.x < GAME_WIDTH / 2 ? 1 : -1,
        park: { x: cluster.x, y: cluster.y, radius: cluster.radius },
        covered: cluster.members.map((m) => m.spinner),
        hitsNeeded: shooHits(BLOCKER.baseHits + BLOCKER.hitsPerGigIndex * d.gig.index, d.talents),
        fitToCluster: true,
      },
    };
  }
  const area = wallAreaFor(d.world);
  const top = area.y + M.treatArcPx;
  const bottom = area.y + area.height * TREAT_HEIGHT_SHARE;
  const y = top + random() * Math.max(0, bottom - top);
  return { kind: 'treat', spec: { def, dir: side(), y } };
}

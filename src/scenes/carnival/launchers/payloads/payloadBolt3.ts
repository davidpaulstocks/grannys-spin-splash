/**
 * A bolt's phase-3 payload traits as it leaves (round 4, behind the `pay` arm; called by `applyPayload`
 * on every launch, so a pooled bolt keeps none from its last shot): a rain cloud's, a wave's, a
 * freeze's or a vortex's shot is lobbed over everything to land on the spot it was aimed at (`LOB`:
 * it meets what is there, a creature, the boss, a bomb, the cage), where it does its thing; a pinball flies
 * through everything for a long way at its own speed (`boltSpeedPx`), its bounces in hand (its way is
 * cut at the next wall once they are spent, `payFlight.ts`); a bola sweeps the width of its bar.
 */

import type { Bolt } from '../../controls/fire.types';
import type { LauncherSpec } from '../launcher.types';
import { bolaReachMul } from './bola';
import { LOB, PINBALL } from './payload4.data';
import { ROLL_PIERCE } from './roller';

/** What `phase3Bolt` reads and writes on a bolt. */
export type Phase3Bolt = Pick<
  Bolt,
  'x' | 'y' | 'left' | 'size' | 'pierce' | 'ricochets' | 'floorBounce' | 'reachMul' | 'over'
> &
  Partial<Pick<Bolt, 'landing' | 'bounce' | 'bola'>>;

const LANDINGS = ['rain', 'wave', 'freeze', 'vortex'] as const;
type LandingKind = (typeof LANDINGS)[number];
const isLanding = (id: string): id is LandingKind => (LANDINGS as readonly string[]).includes(id);

/** Gives bolt `b`, aimed `aimed` px away, launcher `l`'s phase-3 traits (none for any other payload). */
export function phase3Bolt(b: Phase3Bolt, l: LauncherSpec, aimed: number): void {
  b.landing = isLanding(l.id) ? { kind: l.id, r: l.areaPx ?? 0, s: l.columnS ?? 0 } : null;
  b.bounce = l.id === 'pinball' ? { left: l.count ?? 0, dings: 0, at: { x: b.x, y: b.y } } : null;
  b.bola = l.id === 'bola' ? { bar: l.areaPx ?? 0, wrapped: false } : null;
  if (b.landing) {
    // Lobbed to land on the spot it was aimed at, meeting what is there; nothing carries it on.
    b.over = LOB.descentPx;
    b.left = aimed;
    b.pierce = 0;
    b.ricochets = 0;
    b.floorBounce = false;
  }
  if (b.bounce) {
    b.pierce = Math.max(b.pierce, ROLL_PIERCE);
    b.ricochets = 0;
    b.floorBounce = false;
    b.left = PINBALL.wayPx;
  }
  if (b.bola) b.reachMul = bolaReachMul(b.bola.bar, b.size);
}

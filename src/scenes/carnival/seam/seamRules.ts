/** The seam thief, pure: his beats from the cage's burst to the next round's perch, and where he perches. */

import type { Zone } from '../rails/railRules';
import type { Box } from '../hidden/hiddenRules';
import { rectHitsZone } from '../props/fixtureRules';
import { PERCH_SPOTS, SEAM } from './seam.data';

export type SeamPhase = 'idle' | 'burst' | 'prize' | 'run' | 'away' | 'perched' | 'done';

export type SeamEvent =
  | 'start'
  | 'prize'
  | 'snatch'
  | 'grab'
  | 'gone'
  | 'perch'
  | 'complete'
  | 'recovered-shot'
  | 'recovered-timeout';

export interface SeamMachine {
  phase: SeamPhase;
  ms: number;
  /** The round the cage burst in. */
  round: number;
  grabbed: boolean;
  completeSent: boolean;
}

export interface SeamInput {
  dtMs: number;
  round: number;
  mode: 'play' | 'results';
  /** The cage is bursting (or has burst). */
  bursting: boolean;
  /** The cage's climax has played out. */
  finished: boolean;
  /** A bolt flew this frame. */
  shot: boolean;
  /** A bolt touched the perched thief this frame. */
  hit: boolean;
}

export function newSeam(): SeamMachine {
  return { phase: 'idle', ms: 0, round: 0, grabbed: false, completeSent: false };
}

/** True while the freed round must wait for him (the boss's finish is held). */
export function seamBusy(m: SeamMachine): boolean {
  return m.phase === 'prize' || m.phase === 'run';
}

/** One frame. `sessionUsed` is true when he has already stolen once this session (he never steals twice). */
export function stepSeam(m: SeamMachine, i: SeamInput, sessionUsed: boolean): SeamEvent[] {
  const out: SeamEvent[] = [];
  switch (m.phase) {
    case 'idle':
      if (!sessionUsed && (i.bursting || i.finished)) {
        m.phase = 'burst';
        m.round = i.round;
        out.push('start');
      }
      break;
    case 'burst':
      if (i.round !== m.round) m.phase = 'done';
      else if (i.finished) {
        m.phase = 'prize';
        m.ms = 0;
        out.push('prize');
      }
      break;
    case 'prize':
      m.ms += i.dtMs;
      if (m.ms >= SEAM.prizeShowMs) {
        m.phase = 'run';
        m.ms = 0;
        out.push('snatch');
      }
      break;
    case 'run':
      m.ms += i.dtMs;
      if (!m.grabbed && m.ms >= SEAM.runMs * SEAM.grabShare) {
        m.grabbed = true;
        out.push('grab');
      }
      if (m.ms >= SEAM.runMs) {
        m.phase = 'away';
        m.ms = 0;
        out.push('gone');
      }
      break;
    case 'away':
    case 'perched':
      afterSeam(m, i, out);
      break;
    case 'done':
      if (!m.completeSent && i.round > m.round && i.shot) {
        m.completeSent = true;
        out.push('complete');
      }
      break;
  }
  return out;
}

/** The next round's half: the first shot completes the crossing, he perches, and is recovered one way or the other. */
function afterSeam(m: SeamMachine, i: SeamInput, out: SeamEvent[]): void {
  if (i.round <= m.round) return;
  if (!m.completeSent && i.shot) {
    m.completeSent = true;
    out.push('complete');
  }
  if (m.phase === 'away') {
    if (i.mode !== 'play') return;
    m.ms += i.dtMs;
    if (m.ms >= SEAM.perchDelayMs) {
      m.phase = 'perched';
      m.ms = 0;
      out.push('perch');
    }
    return;
  }
  m.ms += i.dtMs;
  if (i.hit) {
    m.phase = 'done';
    out.push('recovered-shot');
  } else if (m.ms >= SEAM.recoverWithinMs) {
    m.phase = 'done';
    out.push('recovered-timeout');
  }
}

/** Where his signpost stands: the first candidate whose footprint clears every zone, else the first. */
export function perchSpot(box: Box, zones: readonly Zone[]): { x: number; y: number } {
  const half = SEAM.thiefPx * 0.6;
  const spots = PERCH_SPOTS.map((s) => ({
    x: s.side === 'left' ? box.left + s.fromEdge : box.right - s.fromEdge,
    y: box.top + (box.bottom - box.top) * s.heightShare,
  }));
  const free = spots.find((p) =>
    zones.every((z) => !rectHitsZone({ x: p.x, y: p.y, hw: half, hh: half }, z, 0)),
  );
  return free ?? spots[0] ?? { x: box.right - 120, y: (box.top + box.bottom) / 2 };
}

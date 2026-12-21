/**
 * Law 6 (pure, unit-tested): never close a loop without the next one open. Before a beat that
 * finishes something runs, the rule predicts what the player will see when it is over and asks for a
 * want to be in view: a faded musician, a wrapped gift, the caged bandleader or the next animal on
 * the bus. The bandleader's return and what follows need the bus parked first; if it is not, the
 * rule's fix is to bring it in.
 */

import type { BeatKind, BusState, LeaderState, Want } from '../restore.types';

/** What the stage holds at one moment. */
export interface LoopSnapshot {
  /** Faded or soaking musicians on stage. */
  readonly faded: number;
  readonly giftWaiting: boolean;
  readonly leader: LeaderState;
  readonly bus: BusState;
}

export type LoopFix = 'arriveBus' | null;

export interface LoopVerdict {
  readonly ok: boolean;
  /** The first want in view once the beat is over, or null. */
  readonly want: Want | null;
  readonly fix: LoopFix;
}

/** Beats after which the next animal must already be waiting on the bus. */
const NEEDS_BUS: ReadonlySet<BeatKind> = new Set<BeatKind>(['leaderBack', 'chorus', 'busLeaves']);

/** Every want in view, most urgent first. */
export function wantsInView(s: LoopSnapshot): Want[] {
  const wants: Want[] = [];
  if (s.faded > 0) wants.push('fadedMusician');
  if (s.giftWaiting) wants.push('wrappedGift');
  if (s.leader !== 'back') wants.push('cagedLeader');
  if (s.bus !== 'away') wants.push('nextAnimalOnBus');
  return wants;
}

/** What the stage holds once `kind` has run (`offersGift`: the beat sets a wrapped box down). */
export function snapshotAfter(kind: BeatKind, s: LoopSnapshot, offersGift: boolean): LoopSnapshot {
  const giftWaiting = s.giftWaiting || offersGift;
  switch (kind) {
    case 'cageOpen':
      return { ...s, giftWaiting, leader: s.leader === 'caged' ? 'open' : s.leader };
    case 'leaderBack':
      return { ...s, giftWaiting, leader: 'back' };
    case 'busLeaves':
      return { ...s, giftWaiting, bus: 'leaving' };
    default:
      return { ...s, giftWaiting };
  }
}

/** Whether `kind` may close its loop now, and what to do first if not. */
export function openLoopRule(kind: BeatKind, s: LoopSnapshot, offersGift = false): LoopVerdict {
  if (NEEDS_BUS.has(kind) && s.bus === 'away') return { ok: false, want: null, fix: 'arriveBus' };
  const want = wantsInView(snapshotAfter(kind, s, offersGift))[0] ?? null;
  return { ok: want !== null, want, fix: null };
}

/** The words of the duel's contract (no Phaser at run time). */

import type { CarnivalBoss } from '../CarnivalBoss';
import type { BossMissiles } from '../BossMissiles';
import type { BossMoves } from '../bosses/moves/BossMoves';
import type { BossHost } from '../bossHost.types';
import type { DuelFight } from './DuelFight';

/** A question: his gold thing thrown at Granny, or himself, gold, lunging at her. */
export type QuestionKind = 'throw' | 'lunge';

export interface Question {
  readonly kind: QuestionKind;
  /** Gold in sight to the blow: a throw's flight, a lunge's wind-up. Final: scale it by nothing else. */
  readonly warnMs: number;
  /** Its place in the series (0-based) and how many the series asks. */
  readonly index: number;
  readonly of: number;
  /** Counts up through the fight. */
  readonly id: number;
}

/**
 * - `rest`: between rounds or between two questions;
 * - `windup`: he rears back (a throw: his pose, nothing gold yet; a lunge: he is gold and can be hit);
 * - `flight`: the gold thing is in the air and can be hit, or his lunge is coming down (too late);
 * - `returned`: it flies back at him;  `open`: dazed;  `recover`: he shakes it off;  `over`: the end.
 */
export type Beat = 'rest' | 'windup' | 'flight' | 'returned' | 'open' | 'recover' | 'over';

/** Why he opened. */
export type OpenWhy = 'full' | 'perfect' | 'partial' | 'self';

export interface ShieldState {
  readonly up: boolean;
  /** 0 to `SHIELD_HITS` - 1 while it is up. */
  readonly cracks: number;
}

/** What happened, told to every part in the order it happened. */
export type DuelEvent =
  /** He starts to wind up; it lasts `ms` (a lunge's is its warning). */
  | { readonly type: 'windup'; readonly q: Question; readonly ms: number }
  /** A throw leaves his hand and must land in `ms` (then `fight.landed()`); a lunge comes down (`ms` 0: the part's own dive). */
  | { readonly type: 'flight'; readonly q: Question; readonly ms: number }
  /** A question was answered: the thing meets him again in `ms`. */
  | {
      readonly type: 'returned';
      readonly q: Question;
      readonly perfect: boolean;
      readonly ms: number;
    }
  /** It hits him in the face; `damage` is taken from him (0 but for the last stages' finishing return). */
  | {
      readonly type: 'struck';
      readonly q: Question;
      readonly perfect: boolean;
      readonly damage: number;
    }
  /** The blow landed on Granny (`stalled`: nobody said so in time, and no heart may be taken for it). */
  | { readonly type: 'landed'; readonly q: Question; readonly stalled: boolean }
  | {
      readonly type: 'open';
      readonly why: OpenWhy;
      readonly ms: number;
      /** 1 for the first window of the fight. */
      readonly round: number;
    }
  /** A hit on him (not on his shield); `open`: a heavy blow. */
  | {
      readonly type: 'hit';
      readonly open: boolean;
      readonly weak: boolean;
      readonly damage: number;
    }
  /** The window closes: its time is up, or its third of him is taken (`spent`). */
  | { readonly type: 'recover'; readonly spent: boolean; readonly ms: number }
  | {
      readonly type: 'shield';
      readonly change: 'up' | 'crack' | 'broken' | 'knocked';
      readonly cracks: number;
    }
  /** Everything in the air goes: a retry, or a gloat. The next round starts after a rest. */
  | { readonly type: 'cancel' }
  /** The fight is over (beaten or gone): put every sign away. */
  | { readonly type: 'over' };

/** The real things of the fight, for the parts. */
export interface DuelHost {
  readonly h: BossHost;
  readonly boss: CarnivalBoss;
  readonly pool: BossMissiles;
  readonly moves: BossMoves;
  readonly placeId: string;
}

/** One package's part in a live duel. */
export interface DuelPart {
  on?(e: DuelEvent): void;
  /** Every frame the boss is updated, in world seconds, his fall included. */
  update?(dt: number): void;
  destroy?(): void;
}

export type DuelPartMaker = (host: DuelHost, fight: DuelFight) => DuelPart;

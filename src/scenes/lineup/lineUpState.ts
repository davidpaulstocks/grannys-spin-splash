/**
 * What the Line-Up shows of each launcher (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 8,
 * the owner's choice of 2026-12-23: silhouettes, the next three in ghost colour): pure over the save,
 * unit-tested. Owned ones in colour (the one in hand ringed), the next one filling with colour as its
 * gold comes in, the two after it ghosts, the rest dark shapes.
 */

export type CellState = 'owned' | 'next' | 'ghost' | 'shadow';

/** Unowned launchers shown in ghost colour, the next one counted. */
export const GHOSTS = 3;

export interface LineUpEntry {
  readonly id: string;
  readonly state: CellState;
  /** The one in her hands. */
  readonly equipped: boolean;
  /** 0 to 1: how much of its price is saved (the next one only; 1 for owned, 0 otherwise). */
  readonly fill: number;
}

export interface LineUpFacts {
  readonly ladder: readonly string[];
  readonly owned: readonly string[];
  readonly selected: string;
  readonly gold: number;
  /** What a launcher costs. */
  readonly price: (id: string) => number;
}

export interface LineUpState {
  readonly entries: readonly LineUpEntry[];
  /** Launchers owned on the ladder, and the ladder's length ("7 / 90"). */
  readonly ownedCount: number;
  readonly total: number;
  /** The next launcher to buy, or null when every one is owned. */
  readonly nextId: string | null;
  /** Where the Line-Up opens: the next one, else the one in hand. */
  readonly focus: number;
}

/** The Line-Up of `f`. */
export function lineUpState(f: LineUpFacts): LineUpState {
  let unowned = 0;
  let nextId: string | null = null;
  const entries = f.ladder.map((id): LineUpEntry => {
    const equipped = id === f.selected;
    if (f.owned.includes(id)) return { id, state: 'owned', equipped, fill: 1 };
    unowned++;
    if (unowned === 1) {
      nextId = id;
      const p = f.price(id);
      const fill = p > 0 ? Math.min(1, Math.max(0, f.gold / p)) : 1;
      return { id, state: 'next', equipped, fill };
    }
    return { id, state: unowned <= GHOSTS ? 'ghost' : 'shadow', equipped, fill: 0 };
  });
  const ownedCount = entries.filter((e) => e.state === 'owned').length;
  const nextAt = entries.findIndex((e) => e.state === 'next');
  const inHand = entries.findIndex((e) => e.equipped);
  return {
    entries,
    ownedCount,
    total: f.ladder.length,
    nextId,
    focus: nextAt >= 0 ? nextAt : Math.max(0, inHand),
  };
}

/** True when every launcher of the tier spanning `from` to `to` (inclusive ladder indices) is owned. */
export function tierComplete(state: LineUpState, from: number, to: number): boolean {
  const span = state.entries.slice(from, to + 1);
  return span.length > 0 && span.every((e) => e.state === 'owned');
}

/** Whether tapping entry `e` can put it in her hands (owned and not already there). */
export function canEquip(e: LineUpEntry): boolean {
  return e.state === 'owned' && !e.equipped;
}

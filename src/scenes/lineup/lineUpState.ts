/**
 * What the Line-Up shows of each launcher (pure over the save, unit-tested in
 * `tests/unit/lineUpLayout.test.ts`). Redesigned 2026-12-23 after the owner found the old row of
 * tier dots and pips confusing: three looks only. Owned ones in full colour (the one in her hands
 * ticked), the next one filling with colour as its gold comes in, every other one a dark shape with
 * a padlock. The arrows hop between the stops a player cares about: the owned ones and the next.
 */

export type CellState = 'owned' | 'next' | 'locked';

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
  /** The one being saved for (left out: the first not owned). */
  readonly next?: string | null;
  /** What a launcher costs. */
  readonly price: (id: string) => number;
}

export interface LineUpState {
  readonly entries: readonly LineUpEntry[];
  /** Launchers owned on the ladder, and the ladder's length ("7/90"). */
  readonly ownedCount: number;
  readonly total: number;
  /** The next launcher to buy, or null when every one is owned. */
  readonly nextId: string | null;
  /** Where the Line-Up opens: the one in her hands (else the best owned, else the first). */
  readonly focus: number;
  /** The best launcher owned (highest on the ladder), or -1. */
  readonly best: number;
}

/** The Line-Up of `f`. */
export function lineUpState(f: LineUpFacts): LineUpState {
  let nextId: string | null = null;
  const entries = f.ladder.map((id): LineUpEntry => {
    const equipped = id === f.selected;
    if (f.owned.includes(id)) return { id, state: 'owned', equipped, fill: 1 };
    if (f.next ? id === f.next : nextId === null) {
      nextId = id;
      const p = f.price(id);
      const fill = p > 0 ? Math.min(1, Math.max(0, f.gold / p)) : 1;
      return { id, state: 'next', equipped, fill };
    }
    return { id, state: 'locked', equipped, fill: 0 };
  });
  let best = -1;
  entries.forEach((e, i) => {
    if (e.state === 'owned') best = i;
  });
  const inHand = entries.findIndex((e) => e.equipped && e.state === 'owned');
  return {
    entries,
    ownedCount: entries.filter((e) => e.state === 'owned').length,
    total: f.ladder.length,
    nextId,
    focus: inHand >= 0 ? inHand : Math.max(0, best),
    best,
  };
}

/** Whether entry `e` can be put in her hands (owned and not already there). */
export function canEquip(e: LineUpEntry): boolean {
  return e.state === 'owned' && !e.equipped;
}

/** Whether the "best one" button is worth showing: something better than the one in hand is owned. */
export function bestIsElsewhere(s: LineUpState): boolean {
  const e = s.entries[s.best];
  return e !== undefined && !e.equipped;
}

/** A stop for the arrows: an owned launcher or the next one. */
function isStop(e: LineUpEntry | undefined): boolean {
  return e !== undefined && e.state !== 'locked';
}

/**
 * Where an arrow from `index` goes in direction `dir` (-1 left, +1 right): the nearest owned launcher
 * or the next one that way, or -1 when there is none (that arrow is hidden).
 */
export function stepStop(s: LineUpState, index: number, dir: -1 | 1): number {
  for (let i = index + dir; i >= 0 && i < s.entries.length; i += dir)
    if (isStop(s.entries[i])) return i;
  return -1;
}

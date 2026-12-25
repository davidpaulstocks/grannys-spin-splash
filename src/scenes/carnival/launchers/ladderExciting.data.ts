/**
 * The exciting early ladder (owner, 2026-12-25: the launcher dangled in the Kitchen was a granny's rocking
 * chair). The catalogue's rungs keep their engine class, payload and material (so every price, boost,
 * neighbour rule and class limit is untouched); only WHO stands on a rung changes: a launcher's id, name,
 * colours and picture move to the other rung of a pair. `LADDER_EXCITING` false gives the old order
 * (and the save migration then does nothing).
 */

/** Master switch: false plays the catalogue's original order. */
export const LADDER_EXCITING = true;

/** Pairs of launcher ids that trade rungs: the dull early one first, the livelier later one second. */
export const LADDER_SWAPS: readonly (readonly [string, string])[] = [
  ['rocking_chair_flinger', 'penguin_popper'],
];

/** The columns of a catalogue line that belong to the launcher, not to the rung: id, name, colours, art. */
const IDENTITY_COLUMNS: readonly number[] = [0, 1, 5, 6];

/** The table with each pair's launchers trading rungs (rung columns stay where they are). */
export function swapTable(table: string, swaps: readonly (readonly [string, string])[]): string {
  const lines = table.split('\n');
  const rows = lines.map((l) => l.split(' | '));
  for (const [a, b] of swaps) {
    const i = rows.findIndex((r) => r[0] === a);
    const j = rows.findIndex((r) => r[0] === b);
    if (i < 0 || j < 0) throw new Error(`ladder swap: ${a} / ${b} not in the table`);
    for (const c of IDENTITY_COLUMNS) {
      const t = rows[i][c];
      rows[i][c] = rows[j][c];
      rows[j][c] = t;
    }
  }
  return rows.map((r) => r.join(' | ')).join('\n');
}

/** An older save's owned ids and selection, trading each pair's two launchers so each keeps its rung. */
export function swapOwned<T extends { unlockedGuns: readonly string[]; selectedGunId: string }>(
  save: T,
  swaps: readonly (readonly [string, string])[] = LADDER_SWAPS,
): T {
  const map = new Map<string, string>();
  for (const [a, b] of swaps) {
    map.set(a, b);
    map.set(b, a);
  }
  const unlocked = save.unlockedGuns.map((id) => map.get(id) ?? id);
  return {
    ...save,
    unlockedGuns: unlocked.filter((id, i) => unlocked.indexOf(id) === i),
    selectedGunId: map.get(save.selectedGunId) ?? save.selectedGunId,
  };
}

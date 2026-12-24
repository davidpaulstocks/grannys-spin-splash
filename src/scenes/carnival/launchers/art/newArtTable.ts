/**
 * Reads the generated table of launchers with new art (`newArt.data.ts`, written by
 * tools/launcherkit/record.py): one row a launcher, so ninety launchers stay one short file.
 *
 * Columns, separated by `|`:
 *   id | frames | top | seats | ties | aspect | cardAspect | ammo | granny | cup | parts
 * Numbers in a point or a box are separated by spaces, the three frames (a, b, c) by commas, and `-`
 * stands for none. `parts` is a list of named fields separated by `;`:
 *   pivot x y; far l t r b; near l t r b; tips ax ay, bx by, cx cy; swing 1; mode tilt
 * (`pivot -` when no pivot is pinned; tips, swing and mode only once the arm has been measured).
 *
 * Pure. A malformed row throws, so a bad table fails the test suite and never reaches the screen.
 */

import type { NewArmParts, NewBox, NewLauncherArt, NewSeat, NewTies } from './newArt.types';

const COLUMNS = 11;
const NONE = '-';

function fail(id: string, what: string, text: string): never {
  throw new Error(`new art table, ${id}: ${what} cannot be read from "${text.trim()}"`);
}

function numbers(id: string, what: string, text: string, count: number): number[] {
  const out = text.trim().split(/\s+/).map(Number);
  if (out.length !== count || out.some((v) => !Number.isFinite(v))) fail(id, what, text);
  return out;
}

function point(id: string, what: string, text: string): NewSeat {
  const [x, y] = numbers(id, what, text, 2);
  return [x, y];
}

function box(id: string, what: string, text: string): NewBox {
  const [l, t, r, b] = numbers(id, what, text, 4);
  return [l, t, r, b];
}

/** The three frames' values of a column: `a, b, c`. */
function frames<T>(
  id: string,
  what: string,
  text: string,
  each: (id: string, what: string, text: string) => T,
): readonly [T, T, T] {
  const cells = text.split(',');
  if (cells.length !== 3) fail(id, what, text);
  return [each(id, what, cells[0]), each(id, what, cells[1]), each(id, what, cells[2])];
}

function armParts(id: string, text: string): NewArmParts {
  const fields = new Map<string, string>();
  for (const field of text.split(';')) {
    const [name, ...rest] = field.trim().split(/\s+/);
    fields.set(name, rest.join(' '));
  }
  const need = (name: string): string => fields.get(name) ?? fail(id, `parts ${name}`, text);
  const pivot = need('pivot');
  const tips = fields.get('tips');
  const swing = fields.get('swing');
  const mode = fields.get('mode');
  if (swing !== undefined && swing !== '1' && swing !== '-1') fail(id, 'parts swing', text);
  if (mode !== undefined && mode !== 'tilt' && mode !== 'turn') fail(id, 'parts mode', text);
  return {
    pivot: pivot === NONE ? null : point(id, 'parts pivot', pivot),
    armFar: box(id, 'parts far', need('far')),
    armNear: box(id, 'parts near', need('near')),
    ...(tips !== undefined ? { tips: frames(id, 'parts tips', tips, point) } : {}),
    ...(swing !== undefined ? { swing: swing === '1' ? (1 as const) : (-1 as const) } : {}),
    ...(mode !== undefined ? { mode } : {}),
  };
}

function rowOf(line: string): [string, NewLauncherArt] {
  const cells = line.split('|').map((c) => c.trim());
  const id = cells[0];
  if (cells.length !== COLUMNS || !id) fail(id || '?', 'the row', line);
  const [, frameCount, top, seats, ties, aspect, cardAspect, ammo, granny, cup, parts] = cells;
  if (frameCount !== '1' && frameCount !== '3') fail(id, 'frames', frameCount);
  if (ammo !== 'ammo' && ammo !== NONE) fail(id, 'ammo', ammo);
  const seated = frames(id, 'seats', seats, point);
  const art: NewLauncherArt = {
    frames: frameCount === '1' ? 1 : 3,
    top: numbers(id, 'top', top, 1)[0],
    seat: seated[0],
    seats: seated,
    ties: ties === NONE ? null : frames<NewTies>(id, 'ties', ties, box),
    aspect: numbers(id, 'aspect', aspect, 1)[0],
    cardAspect: numbers(id, 'cardAspect', cardAspect, 1)[0],
    ammo: ammo === 'ammo',
    ...(granny !== NONE ? { granny: point(id, 'granny', granny) } : {}),
    ...(cup !== NONE ? { cup: numbers(id, 'cup', cup, 1)[0] } : {}),
    ...(parts !== NONE ? { parts: armParts(id, parts) } : {}),
  };
  return [id, art];
}

/** The launchers of a generated table, in the table's order (the ladder's). */
export function parseNewArtTable(table: string): Readonly<Record<string, NewLauncherArt>> {
  const out: Record<string, NewLauncherArt> = {};
  for (const line of table.split('\n')) {
    if (!line.trim()) continue;
    const [id, art] = rowOf(line);
    if (id in out) fail(id, 'the row (listed twice)', line);
    out[id] = art;
  }
  return out;
}

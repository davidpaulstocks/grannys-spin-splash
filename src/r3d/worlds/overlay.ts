/**
 * Puts one place's numbers in the place of the Garden's, in the data objects the stage already reads (pure
 * mechanism, unit-tested). A world's row says which objects it replaces and with what; the Garden's own are
 * kept the first time and given back whenever the Garden (or any place with no row) is stood up. Nothing
 * that reads these objects needs to know which place it is in.
 */

type Bag = Record<string, unknown>;
type Slot = Bag | unknown[];

/** The replaceable objects (or arrays), by the names the rows use. */
export type Slots = Readonly<Record<string, Slot>>;

/** What a place's row may carry: whole replacements by slot name (a name left out keeps the Garden's). */
export type Overlay = Readonly<Record<string, unknown>>;

const originals = new Map<string, unknown>();
let current = '';

const copy = <T>(v: T): T => (Array.isArray(v) ? (v.map(copy) as T) : v && typeof v === 'object' ? ({ ...v } as T) : v);

function fill(target: Slot, source: unknown): void {
  if (Array.isArray(target)) {
    target.length = 0;
    if (Array.isArray(source)) target.push(...source);
    return;
  }
  for (const k of Object.keys(target)) Reflect.deleteProperty(target, k);
  Object.assign(target, source);
}

/** Stands `rows` of `place` up on `slots` (`rows` null: the Garden's own). Cheap when the place is already up. */
export function applyOverlay(slots: Slots, place: string, rows: Overlay | null): void {
  if (place === current) return;
  // The Garden before anything was ever replaced: its own numbers are already up.
  if (current === '' && !rows) {
    current = place;
    return;
  }
  for (const name of Object.keys(slots)) {
    const slot = slots[name];
    if (!slot) continue;
    if (!originals.has(name)) originals.set(name, copy(Array.isArray(slot) ? [...slot] : { ...slot }));
    const own = rows && Object.hasOwn(rows, name) ? rows[name] : originals.get(name);
    fill(slot, own);
  }
  current = place;
}

/** The place whose numbers are up now ('' before any). */
export const overlayPlace = (): string => current;

/** Forgets what was kept (tests only). */
export function resetOverlay(): void {
  originals.clear();
  current = '';
}

/** The place stood up now (the Garden before any call). Here, not beside the rows, so asking does not fetch any place's row. */
export const stagePlace = (): string => overlayPlace() || 'garden';

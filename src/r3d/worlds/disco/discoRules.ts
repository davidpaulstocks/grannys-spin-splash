/** The Disco's small pure rules (unit-tested): where the beat is, and which floor tiles it lights. */

import { DISCO_LIFE as L } from './disco.data';

export interface LitTile {
  /** Which tile of the floor's grid, counted from the middle of the play line. */
  readonly col: number;
  readonly row: number;
  readonly rgb: readonly [number, number, number];
}

const LIGHTS: readonly (readonly [number, number, number])[] = [
  [0.55, 0.1, 0.32],
  [0.1, 0.42, 0.55],
  [0.5, 0.34, 0.06],
  [0.34, 0.16, 0.58],
  [0.12, 0.46, 0.3],
];

/** The share of the beat gone by: the band's when it is heard, the room's own clock when it is not. */
export function beatNow(band: number | null, t: number, bpm: number): { readonly phase: number } {
  const phase = band ?? ((t * bpm) / 60) % 1;
  return { phase: Math.max(0, Math.min(1, phase)) };
}

/** `n` different tiles for this beat: a chequer that hops across the floor, so no tile stays lit for two beats. */
export function litTiles(beat: number, n: number): LitTile[] {
  const [from, to] = L.tiles.z;
  const out: LitTile[] = [];
  const odd = beat % 2;
  const wide = L.tiles.reach * 2;
  const all: [number, number][] = [];
  for (let row = from; row <= to; row++)
    for (let c = 0; c < wide; c++) if ((row + c + 100 + odd) % 2 === 0) all.push([c - L.tiles.reach, row]);
  for (let i = 0; i < Math.min(n, all.length); i++) {
    const [col, row] = all[(i * 8 + beat * 3) % all.length] as [number, number];
    if (out.some((q) => q.col === col && q.row === row)) continue;
    out.push({ col, row, rgb: LIGHTS[(i + beat) % LIGHTS.length] as LitTile['rgb'] });
  }
  return out;
}

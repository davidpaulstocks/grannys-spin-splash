import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  NEW_ART_TABLE,
  NEW_LAUNCHER_ART,
} from '../../src/scenes/carnival/launchers/art/newArt.data';
import { parseNewArtTable } from '../../src/scenes/carnival/launchers/art/newArtTable';

const BAND =
  'sling_one | 3 | 0.096 | 0.497 0.239, 0.5 0.11, 0.495 0.388 | 0.221 0.148 0.774 0.145, 0.41 0.08 0.59 0.08, 0.037 0.237 0.953 0.231 | 0.84 | 0.909 | ammo | - | - | -';
const CUP =
  'pump_one | 1 | 0 | 0.5 0.035, 0.5 0.035, 0.5 0.035 | - | 0.681 | 1.413 | - | - | 0.404 | -';
const GIANT =
  'giant_one | 3 | 0.022 | 0.751 0.086, 0.344 0.708, 0.378 0.083 | - | 0.628 | 1.137 | ammo | 0.56 0.96 | 0.191 | pivot 0.527 0.414; far 0.308 0.022 0.85 0.779; near 0.245 0.039 0.867 0.781; tips 0.804 0.025, 0.294 0.777, 0.326 0.003; swing -1; mode tilt';
const UNMEASURED =
  'giant_two | 3 | 0 | 0.8 0.3, 0.1 0.7, 0.9 0.2 | - | 0.7 | 1.1 | ammo | 0.3 0.97 | 0.16 | pivot -; far 0.5 0 0.9 0.4; near 0 0.1 0.7 0.8';

describe('the generated table of launchers with new art', () => {
  it('reads a banded launcher: three seats, three ties, no cup, no parts', () => {
    const art = parseNewArtTable(BAND).sling_one;
    expect(art).toEqual({
      frames: 3,
      top: 0.096,
      seat: [0.497, 0.239],
      seats: [
        [0.497, 0.239],
        [0.5, 0.11],
        [0.495, 0.388],
      ],
      ties: [
        [0.221, 0.148, 0.774, 0.145],
        [0.41, 0.08, 0.59, 0.08],
        [0.037, 0.237, 0.953, 0.231],
      ],
      aspect: 0.84,
      cardAspect: 0.909,
      ammo: true,
    });
    // Absent, not undefined: the rules read `'cup' in art`-style optionals under exactOptionalPropertyTypes.
    expect(Object.keys(art)).not.toContain('cup');
    expect(Object.keys(art)).not.toContain('granny');
    expect(Object.keys(art)).not.toContain('parts');
  });

  it('reads a launcher with no band: null ties, its cup, one frame, no projectile', () => {
    const art = parseNewArtTable(CUP).pump_one;
    expect(art.frames).toBe(1);
    expect(art.ties).toBeNull();
    expect(art.cup).toBe(0.404);
    expect(art.ammo).toBe(false);
    expect(art.seat).toBe(art.seats[0]);
  });

  it('reads a giant: its tiny Granny and its measured arm', () => {
    const art = parseNewArtTable(GIANT).giant_one;
    expect(art.granny).toEqual([0.56, 0.96]);
    expect(art.parts).toEqual({
      pivot: [0.527, 0.414],
      armFar: [0.308, 0.022, 0.85, 0.779],
      armNear: [0.245, 0.039, 0.867, 0.781],
      tips: [
        [0.804, 0.025],
        [0.294, 0.777],
        [0.326, 0.003],
      ],
      swing: -1,
      mode: 'tilt',
    });
  });

  it('reads an arm not yet measured: no pivot, and no tips, swing or mode at all', () => {
    const parts = parseNewArtTable(UNMEASURED).giant_two.parts;
    expect(parts).toEqual({ pivot: null, armFar: [0.5, 0, 0.9, 0.4], armNear: [0, 0.1, 0.7, 0.8] });
    expect(Object.keys(parts ?? {})).toEqual(['pivot', 'armFar', 'armNear']);
  });

  it('keeps the rows in order and skips blank lines', () => {
    const table = parseNewArtTable(`\n${CUP}\n\n${BAND}\n${GIANT}\n`);
    expect(Object.keys(table)).toEqual(['pump_one', 'sling_one', 'giant_one']);
    expect(parseNewArtTable('')).toEqual({});
  });

  it('throws on a row it cannot read, naming the launcher', () => {
    const bad: readonly string[] = [
      BAND.replace('| 3 |', '| 2 |'), // frames is 1 or 3
      BAND.replace('0.497 0.239,', '0.497,'), // a seat is two numbers
      BAND.replace(', 0.495 0.388', ''), // three seats
      BAND.replace('0.221 0.148 0.774 0.145', '0.221 0.148 0.774'), // a tie is four numbers
      BAND.replace('| 0.84 |', '| wide |'), // an aspect is a number
      BAND.replace('| ammo |', '| yes |'), // ammo or -
      BAND.replace(' | - | - | -', ' | - | -'), // eleven columns
      GIANT.replace('swing -1', 'swing 2'),
      GIANT.replace('mode tilt', 'mode spin'),
      GIANT.replace('far 0.308 0.022 0.85 0.779; ', ''), // a part's boxes are both needed
      `${CUP}\n${CUP}`, // a launcher listed twice
    ];
    for (const table of bad) expect(() => parseNewArtTable(table), table).toThrow(/new art table/);
    expect(() => parseNewArtTable(BAND.replace('| 3 |', '| 2 |'))).toThrow(/sling_one/);
  });

  it('is what the game reads: the shipped table parses to NEW_LAUNCHER_ART', () => {
    expect(parseNewArtTable(NEW_ART_TABLE)).toEqual(NEW_LAUNCHER_ART);
    expect(Object.keys(NEW_LAUNCHER_ART).length).toBeGreaterThan(0);
  });

  it('agrees with the kit record it was generated from, number for number', () => {
    const record = JSON.parse(readFileSync('tools/launcherkit/out/art.json', 'utf8')) as Record<
      string,
      Record<string, unknown>
    >;
    for (const [id, art] of Object.entries(NEW_LAUNCHER_ART)) {
      const rec = record[id];
      expect(rec, id).toBeDefined();
      for (const key of [
        'frames',
        'top',
        'seat',
        'seats',
        'ties',
        'aspect',
        'cardAspect',
        'ammo',
      ]) {
        expect(art[key as keyof typeof art], `${id} ${key}`).toEqual(rec[key]);
      }
      for (const key of ['granny', 'cup', 'parts']) {
        expect(art[key as keyof typeof art], `${id} ${key}`).toEqual(rec[key] ?? undefined);
      }
    }
  });

  it('stays a short file however many launchers pass (the 300-line rule)', () => {
    const lines = readFileSync('src/scenes/carnival/launchers/art/newArt.data.ts', 'utf8').split(
      '\n',
    ).length;
    // Ninety launchers are ninety rows and about twenty lines around them.
    expect(lines).toBeLessThanOrEqual(Object.keys(NEW_LAUNCHER_ART).length + 20);
  });
});

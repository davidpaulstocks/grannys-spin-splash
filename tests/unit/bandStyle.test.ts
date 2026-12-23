import { describe, expect, it } from 'vitest';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { BAND_COLOUR, BAND_OVERRIDES } from '../../src/scenes/carnival/rig/band/band.data';
import {
  bandStyleFor,
  bandTone,
  isVivid,
  pickColours,
  styleKey,
  tierStyle,
} from '../../src/scenes/carnival/rig/band/bandStyle';
import { toHsl } from '../../src/scenes/carnival/projlook/palette';

const KINDS = ['rubber', 'candy', 'braid', 'rope', 'chain', 'energy', 'ice', 'slime'];
const isColour = (c: number): boolean => Number.isInteger(c) && c >= 0 && c <= 0xffffff;

describe('band style', () => {
  it('gives every launcher in the catalogue a complete band', () => {
    expect(LAUNCHER_CATALOG.length).toBe(90);
    for (const row of LAUNCHER_CATALOG) {
      const s = bandStyleFor(row.id);
      expect(KINDS).toContain(s.kind);
      for (const c of [s.main, s.accent, s.glow, s.bindColour, s.leather, s.stitch])
        expect(isColour(c), `${row.id} colour`).toBe(true);
      expect(['cord', 'clamp', 'ring']).toContain(s.bind);
    }
  });

  it('falls back to a plain band for an unknown id', () => {
    const s = bandStyleFor('no_such_launcher');
    expect(s.kind).toBe('rubber');
    expect(s.main).toBe(BAND_COLOUR.redRubber);
  });

  it('follows the tier: rubber in the pocket, candy, braid, rope, chain, then energy', () => {
    expect(tierStyle('common', [0xff6ba8]).kind).toBe('rubber');
    expect(tierStyle('rare', [0x4db3e5]).kind).toBe('candy');
    expect(tierStyle('epic', [0x4db3e5]).kind).toBe('braid');
    expect(tierStyle('legendary', [0x4db3e5]).kind).toBe('rope');
    expect(tierStyle('mythic', [0x4db3e5]).kind).toBe('chain');
    expect(tierStyle('cosmic', [0x4db3e5]).kind).toBe('energy');
  });

  it('makes pocket rubber red for a warm launcher and black for a cool one', () => {
    expect(tierStyle('common', [0xff6ba8]).main).toBe(BAND_COLOUR.redRubber);
    expect(tierStyle('common', [0x4db3e5]).main).toBe(BAND_COLOUR.blackRubber);
  });

  it('lets a material theme win over the tier', () => {
    expect(bandStyleFor('inferno').kind).toBe('energy');
    expect(bandStyleFor('blizzard_blaster').kind).toBe('ice');
    expect(bandStyleFor('snowball_slinger').kind).toBe('ice');
    expect(bandStyleFor('slime_slinger').kind).toBe('slime');
    expect(bandStyleFor('inferno').shimmer).toBe(true);
  });

  it('applies the hand-set overrides', () => {
    for (const [id, o] of Object.entries(BAND_OVERRIDES)) {
      const s = bandStyleFor(id);
      if (o.kind) expect(s.kind).toBe(o.kind);
      if (o.main !== undefined) expect(s.main).toBe(o.main);
    }
  });

  it('never picks a paper-white or ink-black body from the colours', () => {
    const { main, accent } = pickColours([0xf5f2e8, 0x1f2138, 0x4db3e5]);
    expect(isVivid(main)).toBe(true);
    expect(toHsl(main).h).toBeCloseTo(toHsl(0x4db3e5).h, 0);
    expect(main).not.toBe(accent);
  });

  it('brings any colour into a band range', () => {
    for (const c of [0x000000, 0xffffff, 0xff0000, 0x7a7a7a, 0xdff1fb]) {
      const { l } = toHsl(bandTone(c));
      expect(l).toBeGreaterThanOrEqual(0.29);
      expect(l).toBeLessThanOrEqual(0.73);
    }
  });

  it('names a style by its look, so equal bands share pictures', () => {
    expect(styleKey(bandStyleFor('shark_soaker'))).toBe(styleKey(bandStyleFor('shark_soaker')));
    expect(styleKey(bandStyleFor('shark_soaker'))).not.toBe(
      styleKey(bandStyleFor('galaxy_blaster')),
    );
  });
});

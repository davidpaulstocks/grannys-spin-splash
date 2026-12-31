import { existsSync } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { POLISH2 } from '../../src/polish2/polish2.data';
import { polish2On } from '../../src/polish2/polish2';
import { pastView, slideReach, stageFor } from '../../src/r3d/diorama/dioramaRules';
import { lawn, sky } from '../../src/r3d/diorama/stageGround';
import { Builder } from '../../src/r3d/diorama/stageBuilder';
import { readKey } from '../../src/r3d/creatures/pictures';
import { LOOT_CREATURES } from '../../src/r3d/creatures/cast.loot.data';
import { isRiggedSurprise, specsByPicture } from '../../src/r3d/rigged/rigSpec';
import { rigsOf } from '../../src/r3d/worlds/placeRigs';
import { rosterFor } from '../../src/scenes/carnival/surprise/bigRoster.data';
import { regularFlungPath, regularPath } from '../../src/scenes/carnival/regulars';
import { STADIUM_GANG_MEMBERS } from '../../src/scenes/carnival/worlds/stadium.gang';
import { PACKS } from '../../src/scenes/carnival/worlds/packLoaders';
import { CURTAIN } from '../../src/r3d/worlds/curtain/stageCurtain.data';
import { closeMs, curtainReady, newCalm } from '../../src/r3d/worlds/curtain/stageCurtainRules';

afterEach(() => vi.unstubAllGlobals());

describe('the switches', () => {
  it('goes off all at once or one by one in a test link, never in a plain build', () => {
    expect(polish2On('gold', true, '', true)).toBe(true);
    expect(polish2On('gold', true, '?polish2=0', true)).toBe(false);
    expect(polish2On('gold', true, '?polish2=-gold,-wall', true)).toBe(false);
    expect(polish2On('curtain', true, '?polish2=-gold,-wall', true)).toBe(true);
    expect(polish2On('gold', true, '?polish2=0', false)).toBe(true);
    expect(polish2On('gold', false, '', false)).toBe(false);
    expect(Object.values(POLISH2).every(Boolean)).toBe(true);
  });
});

describe('the curtain over a change of world', () => {
  const up = { ageMs: 800, sawGone: true, share: 1, bodies: true, stage: true };
  it('parts only on a stage that is up with its first bodies on it', () => {
    expect(curtainReady(up)).toBe(true);
    expect(curtainReady({ ...up, ageMs: CURTAIN.minMs - 1 })).toBe(false);
    expect(curtainReady({ ...up, sawGone: false })).toBe(false);
    expect(curtainReady({ ...up, share: 0.6 })).toBe(false);
    expect(curtainReady({ ...up, bodies: false })).toBe(false);
  });
  it('waits for late bodies no longer than their cap, for anything no longer than its own, and not at all for a painting', () => {
    expect(curtainReady({ ...up, bodies: false, ageMs: CURTAIN.bodiesMs })).toBe(true);
    expect(curtainReady({ ...up, share: 0, ageMs: CURTAIN.bodiesMs })).toBe(false);
    expect(curtainReady({ ...up, share: 0, sawGone: false, ageMs: CURTAIN.capMs })).toBe(true);
    expect(curtainReady({ ...up, share: 0, sawGone: false, stage: false })).toBe(true);
  });
  it('is shut before the flight ends, quick or slow', () => {
    for (const flight of [350, 500]) expect(closeMs(flight)).toBeLessThan(flight);
    expect(closeMs(2000)).toBe(CURTAIN.closeMaxMs);
  });
  it('parts on a few smooth frames in a row, or gives up waiting for them', () => {
    const calm = newCalm();
    expect([16, 16, 200, 16, 16].some((ms) => calm(ms, 0))).toBe(false);
    expect(calm(16, 0)).toBe(true);
    expect(newCalm()(200, CURTAIN.calmCapMs)).toBe(true);
  });
  it("asks for the villain's skeleton first and each of the gang's once", () => {
    const office = rigsOf('office');
    expect(office[0]).toBe('shred_rig');
    expect(new Set(office).size).toBe(office.length);
    expect(office).toContain('of_chair');
  });
});

describe('big surprises', () => {
  /** Painted on purpose: nothing in 3D has been made of these (docs/POLISH2_2026-12-30.md). */
  const PAINTED: Readonly<Record<string, readonly string[]>> = {
    garden: ['watering_can', 'bloomers'],
    kitchen: ['jelly', 'tea_cosy_ghost', 'scone', 'cheese'],
    toyshop: ['golden_train', 'teddy_bear'],
    workshop: ['umbrella', 'dust_sheet'],
    funfair: ['candyfloss'],
  };
  it('are bodies wherever there is a model or a skeleton of them', () => {
    for (const place of ['garden', ...Object.keys(PACKS)]) {
      const pictures = specsByPicture(place);
      const flat = rosterFor(place)
        .map((e) => e.file)
        .filter((f) => !readKey(`surp_big_${f}`) && !isRiggedSurprise(`surp_big_${f}`, pictures, true));
      expect(flat, place).toEqual(PAINTED[place] ?? []);
    }
  });
  it('leaves every other loose picture of the gang to its still', () => {
    const pictures = specsByPicture('office');
    expect(isRiggedSurprise('visitor_swivel_chair', pictures, true)).toBe(false);
    expect(isRiggedSurprise('surp_big_swivel_chair', pictures, false)).toBe(false);
  });
});

describe('the stage behind a sliding eye', () => {
  it('runs past the view as far as the eye can slide, at the wall and along the floor', () => {
    expect(pastView(-2.2, 0.3)).toBeGreaterThan(2.2 * slideReach());
    expect(pastView(-0.1, 0.3)).toBe(0.3);
    const s = stageFor(720, 1558, 1500, -300);
    for (const lay of [sky, lawn]) {
      const b = new Builder();
      lay(b, s);
      const far = Math.min(...b.at.filter((_, i) => i % 3 === 2));
      const xs = b.at.filter((_, i) => i % 3 === 0 && b.at[i + 2] === far);
      const seen = (s.width / 2) * (1 - far / s.d) + -(far / s.d) * slideReach() * s.d;
      expect(Math.max(...xs), lay.name).toBeGreaterThanOrEqual(seen);
      expect(Math.min(...xs), lay.name).toBeLessThanOrEqual(-seen);
    }
  });
});

describe("the Stadium's stand-ins", () => {
  it('are pictures of the thing itself, idle and flung', () => {
    const art = new Map(STADIUM_GANG_MEMBERS.map((m) => [m.id, m.art.id]));
    for (const id of ['ball', 'flag', 'tout', 'whistle', 'drum']) {
      expect(art.get(`gang_st_${id}`)).toBe(`st_${id}`);
      for (const path of [regularPath(`st_${id}`), regularFlungPath(`st_${id}`)])
        expect(existsSync(`public/${path}`), path).toBe(true);
    }
  });
});

describe('loot', () => {
  it('is gold where it is made of gold', () => {
    expect(LOOT_CREATURES.trophy.gold).toBe(true);
    expect(LOOT_CREATURES.crown.gold).toBe(true);
    expect('gold' in LOOT_CREATURES.cupcake).toBe(false);
  });
});

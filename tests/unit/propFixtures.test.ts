import { describe, expect, it } from 'vitest';

import { newDuck, squeak, duckWidth, squeakHz } from '../../src/scenes/carnival/props/duckRules';
import { BALL_FOOTPRINT, DUCK, HOOP, SEESAW } from '../../src/scenes/carnival/props/fixture.data';
import {
  placeFixtures,
  rectHitsZone,
  rectsOverlap,
} from '../../src/scenes/carnival/props/fixtureRules';
import { fallsThrough, makePay } from '../../src/scenes/carnival/props/hoopRules';
import {
  chickPoint,
  newSeesaw,
  plankAngle,
  shootEnd,
  stepFlight,
} from '../../src/scenes/carnival/props/seesawRules';
import { restingZones, stageRects } from '../../src/scenes/carnival/props/fixtureZones';
import { railZones } from '../../src/scenes/carnival/rails/railZones';
import { view } from '../../src/utils/view';

const WANTS = [
  { id: 'hoop', hw: HOOP.hw, hh: HOOP.hh, slots: HOOP.slots },
  {
    id: 'duck',
    hw: DUCK.hw,
    hh: DUCK.hh,
    slots: DUCK.slots,
  },
  { id: 'seesaw', hw: SEESAW.hw, hh: SEESAW.hh, slots: SEESAW.slots },
];

describe('props stand clear of the rails, cage, muzzle, Gong and ball', () => {
  const wide = { left: 0, right: 1280, top: 70, bottom: 570 };
  const ball = { x: 150, y: 570 - 42, hw: BALL_FOOTPRINT.hw, hh: BALL_FOOTPRINT.hh };
  const zones = restingZones(wide);
  const taken = [ball, ...stageRects(wide)];
  it('finds a free spot for all three on the wide field', () => {
    const spots = placeFixtures(wide, zones, taken, WANTS);
    for (const w of WANTS) expect(spots[w.id], w.id).not.toBeNull();
    for (const w of WANTS) {
      const r = spots[w.id];
      if (!r) continue;
      expect(zones.some((z) => rectHitsZone(r, z))).toBe(false);
      for (const t of taken) expect(rectsOverlap(r, t), `${w.id} vs ${t.x}`).toBe(false);
      expect(r.x - r.hw).toBeGreaterThanOrEqual(wide.left);
      expect(r.x + r.hw).toBeLessThanOrEqual(wide.right);
    }
    const [a, b, c] = ['hoop', 'duck', 'seesaw'].map((k) => spots[k]);
    if (a && b && c) {
      expect(rectsOverlap(a, b)).toBe(false);
      expect(rectsOverlap(a, c)).toBe(false);
      expect(rectsOverlap(b, c)).toBe(false);
    }
  });
  it('leaves a prop out rather than overlapping when the field is narrow', () => {
    const tall = { left: 0, right: 720, top: 70, bottom: 1150 };
    const spots = placeFixtures(tall, restingZones(tall), [ball, ...stageRects(tall)], WANTS);
    const placed = Object.values(spots).filter((r) => r !== null);
    for (let i = 0; i < placed.length; i++)
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        if (a && b) expect(rectsOverlap(a, b)).toBe(false);
      }
  });
  it('uses the same zones as the rails', () => {
    const z = railZones(null);
    expect(z).toHaveLength(2);
    expect(z[0]?.x).toBe(view.centreX);
  });
});

describe('the hoop', () => {
  const rim = { x: 300, y: 300 };
  it('counts a ball falling down through the opening', () => {
    expect(fallsThrough(rim, 300, 280, 302, 320)).toBe(true);
  });
  it('does not count a ball rising through, or falling outside the rim', () => {
    expect(fallsThrough(rim, 300, 320, 300, 280)).toBe(false);
    expect(fallsThrough(rim, 400, 280, 400, 320)).toBe(false);
  });
  it('pays more for each make in one flight', () => {
    expect(makePay(2)).toBeGreaterThan(makePay(1));
  });
});

describe('the rubber duck', () => {
  it('squeaks up a rising scale, and the tenth squeak turns it giant', () => {
    const d = newDuck();
    const pitches: number[] = [];
    let last = '';
    for (let i = 0; i < DUCK.giantAt; i++) {
      const r = squeak(d, i * 1000);
      last = r.kind;
      if (r.kind === 'squeak') pitches.push(r.semitones);
    }
    expect(pitches).toHaveLength(DUCK.giantAt - 1);
    expect([...pitches].sort((a, b) => a - b)).toEqual(pitches);
    expect(last).toBe('giant');
    expect(d.giant).toBe(true);
    expect(duckWidth(d)).toBe(DUCK.smallPx * 4);
  });
  it('ignores a squeak that comes too soon, and goes back to small after the giant has had its hits', () => {
    const d = newDuck();
    expect(squeak(d, 0).kind).toBe('squeak');
    expect(squeak(d, 50).kind).toBe('none');
    for (let i = 1; i < DUCK.giantAt; i++) squeak(d, i * 1000);
    expect(d.giant).toBe(true);
    let end = '';
    for (let i = 0; i < DUCK.giantHits; i++) end = squeak(d, 20000 + i * 1000).kind;
    expect(end).toBe('shrink');
    expect(d.giant).toBe(false);
  });
  it('a semitone ladder doubles the pitch each octave', () => {
    expect(squeakHz(12) / squeakHz(0)).toBeCloseTo(2);
  });
});

describe('the see-saw', () => {
  it('flings the chick when the high end is shot, and it lands on the end that was shot', () => {
    const s = newSeesaw();
    expect(s.chickEnd).toBe(0);
    expect(shootEnd(s, 0, 0)).toBe(false);
    expect(shootEnd(s, 1, 0)).toBe(true);
    expect(shootEnd(s, 0, 10)).toBe(false);
    expect(stepFlight(s, SEESAW.flightS / 2)).toBe(false);
    expect(stepFlight(s, SEESAW.flightS)).toBe(true);
    expect(s.chickEnd).toBe(1);
    expect(shootEnd(s, 0, 5000)).toBe(true);
  });
  it('tips the end the chick sits on down, and the shot end while it is in the air', () => {
    const s = newSeesaw();
    expect(plankAngle(s)).toBeLessThan(0);
    shootEnd(s, 1, 0);
    expect(plankAngle(s)).toBeGreaterThan(0);
  });
  it('the chick travels from one end to the other over an arc', () => {
    const a = { x: 0, y: 100 };
    const b = { x: 200, y: 100 };
    expect(chickPoint(a, b, 0)).toEqual(a);
    expect(chickPoint(a, b, 1).x).toBeCloseTo(200);
    expect(chickPoint(a, b, 0.5).y).toBeLessThan(100 - SEESAW.apexPx * 0.9);
  });
});

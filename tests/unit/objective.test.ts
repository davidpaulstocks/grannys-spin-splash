import { describe, expect, it } from 'vitest';

import { HAND_PIXELS, HAND_TIP } from '../../src/ui/hand.data';
import { fingertipAt, handSize, originFor } from '../../src/ui/handTip';
import {
  nextDwell,
  objectivePoint,
  pickObjective,
  settled,
  type ObjectiveInputs,
} from '../../src/scenes/concert/teach/objective';

const base: ObjectiveInputs = {
  playMs: 10000,
  popups: [],
  chair: null,
  prize: null,
  stopped: [],
  from: { x: 0, y: 0 },
  keep: null,
};
const spot = (x: number, y: number, radius = 40) => ({ x, y, radius });

describe('pickObjective', () => {
  it('prefers a pop-up in the first minute, then the chair, then the prize, then a stopped instrument', () => {
    const all = {
      ...base,
      popups: [spot(500, 100)],
      chair: spot(100, 100),
      prize: spot(200, 200),
      stopped: [{ id: '3', ...spot(10, 10) }],
    };
    expect(pickObjective(all)?.kind).toBe('popup');
    expect(pickObjective({ ...all, popups: [] })?.kind).toBe('chair');
    expect(pickObjective({ ...all, popups: [], chair: null })?.kind).toBe('prize');
    expect(pickObjective({ ...all, popups: [], chair: null, prize: null })?.kind).toBe(
      'instrument',
    );
    expect(pickObjective(base)).toBeNull();
  });

  it('ignores pop-ups after the opening minute', () => {
    const o = pickObjective({ ...base, playMs: 61000, popups: [spot(1, 1)], chair: spot(5, 5) });
    expect(o?.kind).toBe('chair');
  });

  it('chooses the stopped instrument nearest the aim and keeps it while it is still stopped', () => {
    const stopped = [
      { id: 'a', ...spot(100, 0) },
      { id: 'b', ...spot(300, 0) },
    ];
    expect(pickObjective({ ...base, stopped })?.id).toBe('a');
    expect(pickObjective({ ...base, stopped, from: { x: 290, y: 0 } })?.id).toBe('b');
    expect(pickObjective({ ...base, stopped, from: { x: 290, y: 0 }, keep: 'a' })?.id).toBe('a');
  });

  it('only one objective is ever returned and a pop-up is led ahead', () => {
    const popup = { ...spot(100, 100), lead: (s: number) => ({ x: 100 + 400 * s, y: 100 }) };
    const o = pickObjective({ ...base, popups: [popup] });
    if (!o) throw new Error('no objective');
    expect(objectivePoint(o).x).toBeGreaterThan(100);
    const still = pickObjective({ ...base, chair: spot(100, 100) });
    if (!still) throw new Error('no objective');
    expect(objectivePoint(still)).toEqual({ x: 100, y: 100 });
  });
});

describe('aim dwell', () => {
  const o = pickObjective({ ...base, chair: spot(200, 200, 30) });
  it('grows while the aim is within 70 px and resets when it leaves', () => {
    let d = 0;
    d = nextDwell(d, { x: 240, y: 200 }, o, 300);
    expect(settled(d)).toBe(false);
    d = nextDwell(d, { x: 230, y: 210 }, o, 300);
    expect(settled(d)).toBe(true);
    expect(nextDwell(d, { x: 400, y: 200 }, o, 16)).toBe(0);
    expect(nextDwell(d, null, o, 16)).toBe(0);
  });
});

describe('the hand fingertip', () => {
  const target = { x: 321, y: 187 };
  it('sits exactly on the target for several scales and rotations (origin on the tip)', () => {
    for (const scale of [0.5, 1, 1.35, 1.7]) {
      for (const rotation of [0, 0.4, -1, Math.PI]) {
        const pose = { origin: HAND_TIP, scale, rotation };
        const tip = fingertipAt(target, pose);
        expect(tip.x).toBeCloseTo(target.x, 6);
        expect(tip.y).toBeCloseTo(target.y, 6);
      }
    }
  });
  it('originFor puts the fingertip on the target whatever the origin (centre, corner)', () => {
    for (const origin of [{ x: 0.5, y: 0.5 }, { x: 0, y: 0 }, HAND_TIP]) {
      for (const scale of [0.8, 1.1, 1.7]) {
        for (const rotation of [0, 0.7, -2.2]) {
          const pose = { origin, scale, rotation };
          const tip = fingertipAt(originFor(target, pose), pose);
          expect(tip.x).toBeCloseTo(target.x, 6);
          expect(tip.y).toBeCloseTo(target.y, 6);
        }
      }
    }
  });
  it('the measured tip is on the raised finger, near the top and left of centre', () => {
    expect(HAND_TIP.y).toBeLessThan(0.05);
    expect(HAND_TIP.x).toBeGreaterThan(0.25);
    expect(HAND_TIP.x).toBeLessThan(0.35);
    expect(handSize().width / handSize().height).toBeCloseTo(
      HAND_PIXELS.width / HAND_PIXELS.height,
    );
  });
});

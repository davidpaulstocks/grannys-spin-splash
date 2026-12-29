import { describe, expect, it, vi } from 'vitest';

// These pin the legacy assist rules; free aim (the default) has its own tests in freeaim.test.ts.
vi.mock('../../src/scenes/carnival/freeaim/freeaim.data', async (orig) => ({
  ...(await orig<typeof import('../../src/scenes/carnival/freeaim/freeaim.data')>()),
  FREEAIM_ON: false,
  FIXES_ON: false,
}));

import { cageAssist } from '../../src/scenes/carnival/cageRules';
import { assistedAim } from '../../src/scenes/carnival/powerRules';
import {
  fixtureAt,
  insideAny,
  resolveTapAim,
  type AimEntry,
} from '../../src/scenes/carnival/controls/aimRules';
import { CTL } from '../../src/scenes/carnival/controls/controls.data';
import { dotsAlong, previewPath } from '../../src/scenes/carnival/controls/previewRules';
import {
  assistLine,
  cagePull,
  burstFor,
  pullFrom,
  rayToBox,
} from '../../src/scenes/carnival/controls/slingRules';
import { easeStep, stickTarget } from '../../src/scenes/carnival/controls/stickRules';
import {
  chooseVariant,
  ctlButtonWanted,
  nextVariant,
  parseVariant,
  pressEventFor,
} from '../../src/scenes/carnival/controls/variant';

const egg: AimEntry = { id: -101, t: { x: 430, y: 804, r: 70, fixed: true } };
const duck: AimEntry = { id: 1, t: { x: 650, y: 700, r: 40 } };

describe('tap aim on a prop (the bottom-props bug)', () => {
  it('root cause: the old assist, which knew only creatures, dragged a tap off the prop', () => {
    const old = assistedAim(430, 804, [duck.t], 1, true);
    expect(Math.hypot(old.x - 430, old.y - 804)).toBeGreaterThan(egg.t.r);
  });
  it('a tap on a prop is never pulled onto a creature nearby', () => {
    const r = resolveTapAim(430, 804, [duck, egg], { first: false, strength: 1, touch: true });
    expect(r).toEqual({ x: 430, y: 804, fixed: true });
  });
  it('a tap beside a prop is pulled onto it, not onto a farther creature', () => {
    const r = resolveTapAim(430, 900, [duck, egg], { first: false, strength: 1, touch: true });
    expect(Math.hypot(r.x - 430, r.y - 804)).toBeLessThan(Math.hypot(r.x - 430, r.y - 900));
  });
  it('the first shot goes to a creature, never a prop it was not aimed at', () => {
    const r = resolveTapAim(540, 780, [duck, egg], { first: true, strength: 1, touch: true });
    expect(r.x).toBe(650);
    expect(r.fixed).toBe(false);
  });
  it('finds the fixture a point is on', () => {
    expect(fixtureAt(430, 804, [duck, egg])?.id).toBe(-101);
    expect(fixtureAt(700, 700, [duck, egg])).toBeNull();
  });
});

describe('the lit cage and the bottom props (root cause)', () => {
  const cage = { x: 640, y: 470, r: 150, reach: 180 };
  it('the cage assist swallowed a tap on a prop standing near its base', () => {
    const pulled = cageAssist({ x: 340, y: 575 }, cage, cage.reach);
    expect(pulled).toEqual({ x: 640, y: 470 });
  });
  it('a press inside a prop or creature is never given to the cage', () => {
    expect(
      insideAny(340, 575, [{ id: -101, t: { x: 340, y: 575, r: 70, fixed: true } }]),
    ).not.toBeNull();
    expect(insideAny(500, 300, [{ id: 1, t: { x: 340, y: 575, r: 70 } }])).toBeNull();
  });
  it('a sling line near the cage is turned onto it, but not one running through a prop', () => {
    const o = { x: 640, y: 700 };
    expect(cagePull(o, -Math.PI / 2 + 0.3, cage, [])).toBeCloseTo(-Math.PI / 2, 1);
    const prop = { id: -1, t: { x: 640 - 150, y: 700 - 150, r: 70, fixed: true } };
    expect(cagePull(o, Math.atan2(-150, -150), cage, [prop])).toBeNull();
  });
});

describe('sling pull', () => {
  it('goes opposite the drag', () => {
    const p = pullFrom({ x: 500, y: 400 }, { x: 500, y: 500 });
    expect(p.angle).toBeCloseTo(-Math.PI / 2);
    expect(p.active).toBe(true);
  });
  it('a short pull cancels and power is 0 to 1', () => {
    expect(pullFrom({ x: 0, y: 0 }, { x: 0, y: 10 }).active).toBe(false);
    expect(pullFrom({ x: 0, y: 0 }, { x: 0, y: 1000 }).power).toBe(1);
    expect(pullFrom({ x: 0, y: 0 }, { x: 0, y: CTL.minPullPx }).power).toBe(0);
  });
  it('a forgiving pull is never weak and is full sooner', () => {
    const light = pullFrom({ x: 0, y: 0 }, { x: 0, y: CTL.minPullPx + 1 }, true);
    expect(light.power).toBeGreaterThanOrEqual(CTL.forgivingFloor);
    const mid = pullFrom(
      { x: 0, y: 0 },
      { x: 0, y: CTL.minPullPx + 0.6 * (CTL.maxPullPx - CTL.minPullPx) },
      true,
    );
    expect(mid.power).toBe(1);
  });
  it('power sets the burst', () => {
    expect(burstFor(0).spread).toHaveLength(1);
    expect(burstFor(1).spread).toHaveLength(3);
    expect(burstFor(1).sizeMul).toBeGreaterThan(burstFor(0).sizeMul);
  });
});

describe('line assist', () => {
  const o = { x: 640, y: 700 };
  it('bends toward a near miss', () => {
    const a = assistLine(o, -Math.PI / 2 + 0.25, [{ id: 1, t: { x: 640, y: 300, r: 40 } }], {
      first: false,
      strength: 1,
      forgiving: false,
    });
    expect(Math.abs(a.angle + Math.PI / 2)).toBeLessThan(0.25);
  });
  it('keeps a line that already passes through', () => {
    const a = assistLine(o, -Math.PI / 2, [{ id: 1, t: { x: 650, y: 300, r: 40 } }], {
      first: false,
      strength: 1,
      forgiving: false,
    });
    expect(a.angle).toBeCloseTo(-Math.PI / 2);
  });
  it('the first shot goes dead at the creature nearest, even far off the line', () => {
    const a = assistLine(o, -Math.PI / 2 + 1, [{ id: 1, t: { x: 300, y: 300, r: 40 } }], {
      first: true,
      strength: 1,
      forgiving: true,
    });
    expect(a.angle).toBeCloseTo(Math.atan2(300 - 700, 300 - 640));
  });
  it('a line through a prop stays on it', () => {
    const a = assistLine(o, Math.atan2(104, -210), [duck, egg], {
      first: false,
      strength: 1,
      forgiving: false,
    });
    expect(a.fixed).toBe(true);
  });
  it('rayToBox stops at the edge', () => {
    expect(
      rayToBox({ x: 100, y: 100 }, 0, { left: 0, top: 0, right: 300, bottom: 300 }),
    ).toBeCloseTo(200);
  });
});

describe('preview path', () => {
  const things = [
    { x: 640, y: 300, r: 40, kind: 'target' },
    { x: 800, y: 260, r: 40, kind: 'target' },
  ];
  it('ends at the first thing it reaches and ricochets to the next', () => {
    const p = previewPath({ x: 640, y: 700 }, -Math.PI / 2, things, { reach: 16, ricochet: true });
    expect(p.hit).toBe(things[0]);
    expect(p.points[1]?.y).toBeCloseTo(300 + 56);
    expect(p.bounced).toBe(true);
    expect(p.points).toHaveLength(3);
  });
  it('runs on in the open', () => {
    const p = previewPath({ x: 640, y: 700 }, 0, things, { reach: 16, ricochet: true });
    expect(p.hit).toBeNull();
  });
  it('spaces dots evenly along the path', () => {
    const d = dotsAlong(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      30,
      0,
      10,
    );
    expect(d.map((q) => q.x)).toEqual([30, 60, 90]);
  });
});

describe('stick', () => {
  const box = { left: 0, top: 0, right: 1000, bottom: 1000 };
  it('stays put in the dead zone and is clamped in the box', () => {
    expect(stickTarget({ x: 500, y: 500 }, { x: 0.01, y: 0 }, box)).toEqual({ x: 500, y: 500 });
    expect(stickTarget({ x: 900, y: 500 }, { x: 1, y: 0 }, box).x).toBe(1000);
  });
  it('eases toward the want', () => {
    const p = easeStep({ x: 0, y: 0 }, { x: 100, y: 0 }, 0.05);
    expect(p.x).toBeGreaterThan(0);
    expect(p.x).toBeLessThan(100);
  });
});

describe('variant choice', () => {
  const base = { links: true, search: '', stored: null, touch: true };
  it('defaults to sling on a finger and tap on a mouse', () => {
    expect(chooseVariant(base)).toBe('sling');
    expect(chooseVariant({ ...base, touch: false })).toBe('point');
  });
  it('a link beats the stored pick, and neither counts outside test builds', () => {
    expect(chooseVariant({ ...base, search: '?ctl=stick', stored: 'flick' })).toBe('stick');
    expect(chooseVariant({ ...base, search: '?ctlbtn=1', stored: 'flick' })).toBe('flick');
    expect(chooseVariant({ ...base, links: false, search: '?ctl=stick' })).toBe('sling');
  });
  it('ignores a stored pick unless the corner switch is shown (every player gets the default)', () => {
    expect(chooseVariant({ ...base, stored: 'flick' })).toBe('sling');
    expect(chooseVariant({ ...base, touch: false, stored: 'stick' })).toBe('point');
  });
  it('shows the corner switch only in a test build opened with ?ctlbtn=1', () => {
    expect(ctlButtonWanted(true, '')).toBe(false);
    expect(ctlButtonWanted(true, '?verb=carnival&ctl=sling')).toBe(false);
    expect(ctlButtonWanted(true, '?verb=carnival&ctlbtn=1')).toBe(true);
    expect(ctlButtonWanted(false, '?ctlbtn=1')).toBe(false);
  });
  it('cycles through all four and parses', () => {
    let v = parseVariant('sling');
    const seen = new Set<string>();
    for (let i = 0; i < 4 && v; i++) {
      seen.add(v);
      v = nextVariant(v);
    }
    expect(seen.size).toBe(4);
    expect(parseVariant('nope')).toBeNull();
  });
  it('release-fired schemes count the release as the press', () => {
    expect(pressEventFor('sling')).toBe('ctlrelease');
    expect(pressEventFor('tap')).toBe('pointerdown');
  });
});

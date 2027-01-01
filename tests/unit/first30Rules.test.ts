import { resetExpress } from '../../src/scenes/carnival/gardenlen/express';
import { afterEach, describe, expect, it } from 'vitest';

import { FIRST30, LESSONS, type Lesson } from '../../src/scenes/carnival/first30/first30.data';
import {
  first30Eligible,
  holdsWave,
  leadWay,
  lessonSpot,
  lessonsOver,
  meantFor,
  newClock,
  stepLesson,
  type Ground,
  type LessonEvent,
} from '../../src/scenes/carnival/first30/first30Rules';
import {
  lessonAim,
  lessonClick,
  lessonHand,
  lessonHurry,
  lessonPull,
  setLesson,
} from '../../src/scenes/carnival/first30/first30State';

const [peek, far, lead] = LESSONS as [Lesson, Lesson, Lesson];
const calm = { held: false, hit: false, gone: false };
const g: Ground = {
  left: 0,
  right: 720,
  top: 100,
  bottom: 800,
  muzzle: { x: 360, y: 1000 },
  backY: 260,
  bush: null,
};

afterEach(() => setLesson(null));

describe('who sees the lessons', () => {
  it('only a first-ever player in the Garden, once, with the switch on', () => {
    expect(first30Eligible('garden', true, false, true)).toBe(true);
    expect(first30Eligible('kitchen', true, false, true)).toBe(false);
    expect(first30Eligible('garden', false, false, true)).toBe(false);
    expect(first30Eligible('garden', true, true, true)).toBe(false);
    expect(first30Eligible('garden', true, false, false)).toBe(false);
  });
});

describe('the clock', () => {
  const run = (c = newClock(), now = calm, ms = 20000): LessonEvent => {
    for (let t = 0; t < ms; t += 50) {
      const ev = stepLesson(c, 50, now);
      if (ev) return ev;
    }
    return null;
  };
  it('brings three in order, each after the one before was splashed', () => {
    const c = newClock();
    for (let i = 0; i < 3; i++) {
      expect(c.step).toBe(i);
      expect(run(c)).toBe('come');
      expect(stepLesson(c, 16, { ...calm, hit: true })).toBe('taught');
    }
    expect(lessonsOver(c)).toBe(true);
    expect(run(c)).toBeNull();
  });
  it('waits while something else has the stage', () => {
    const c = newClock();
    expect(run(c, { ...calm, held: true })).toBeNull();
    expect(c.ms).toBe(0);
  });
  it('never waits for ever: an idle player is through in under a minute', () => {
    const c = newClock();
    let ms = 0;
    while (!lessonsOver(c) && ms < 120000) {
      stepLesson(c, 50, calm);
      ms += 50;
    }
    expect(ms).toBeLessThan(60000);
  });
  it('tries a swept lesson again, then moves on', () => {
    const c = newClock();
    for (let i = 0; i < FIRST30.tries; i++) {
      expect(c.step).toBe(0);
      expect(run(c)).toBe('come');
      stepLesson(c, 16, { ...calm, gone: true });
    }
    expect(c.step).toBe(1);
  });
  it('holds the wave for the first one only, and not for long', () => {
    const c = newClock();
    resetExpress(true);
    expect(holdsWave(c, 0)).toBe(false); // the 40-second Garden's crowd is there from the start
    resetExpress(false);
    expect(holdsWave(c, 0)).toBe(true);
    expect(holdsWave(c, FIRST30.holdWavesMs)).toBe(false);
    c.step = 1;
    expect(holdsWave(c, 0)).toBe(false);
  });
});

describe('where they stand', () => {
  it('the first rises where the hand looks, or out of the bush', () => {
    const start = lessonSpot(peek, 0, 120, g);
    const up = lessonSpot(peek, peek.riseMs, 120, g);
    expect(up).toEqual({ x: 360, y: 1000 - FIRST30.aboveMuzzlePx });
    expect(start.y).toBeGreaterThan(up.y);
    const bush = lessonSpot(peek, peek.riseMs, 120, { ...g, bush: { x: 200, y: 700, ry: 60 } });
    expect(bush.x).toBe(200);
    expect(bush.y).toBeLessThan(700 - 60);
  });
  it('the second sits on the back line', () => {
    expect(lessonSpot(far, far.riseMs, 120, g).y).toBe(g.backY);
  });
  it('the third paces at one speed inside the field, and its way agrees with its steps', () => {
    for (let ms = 0; ms < 20000; ms += 100) {
      const a = lessonSpot(lead, ms, 120, g);
      const b = lessonSpot(lead, ms + 10, 120, g);
      expect(a.x).toBeGreaterThanOrEqual(60);
      expect(a.x).toBeLessThanOrEqual(660);
      const v = ((b.x - a.x) / 10) * 1000;
      if (leadWay(ms, g) === leadWay(ms + 10, g))
        expect(v).toBeCloseTo(leadWay(ms, g) * FIRST30.leadSpeed, 3);
    }
  });
});

describe('a throw meant for the lesson', () => {
  const m = { x: 360, y: 1000 };
  const at = { x: 360, y: 600 };
  it('lands when roughly aimed, not when thrown the other way', () => {
    expect(meantFor(peek, m, { x: 470, y: 800 }, at)).toBe(true);
    expect(meantFor(peek, m, { x: 760, y: 950 }, at)).toBe(false);
    expect(meantFor(peek, m, m, at)).toBe(false);
  });
  it('the fence needs a long pull: a short one is not helped', () => {
    const fence = { x: 360, y: 260 };
    expect(meantFor(far, m, { x: 380, y: 700 }, fence)).toBe(false);
    expect(meantFor(far, m, { x: 380, y: 380 }, fence)).toBe(true);
  });
  it('is sent to it alone, and says nothing when no lesson is out', () => {
    expect(lessonAim(() => m, 360, 700)).toBeNull();
    expect(lessonHand()).toBeNull();
    expect(lessonPull(150)).toBe(150);
    expect(lessonHurry()).toBe(1);
    setLesson({ lesson: far, id: 7, x: 360, y: 260 });
    expect(lessonAim(() => m, 370, 350)).toEqual({ x: 360, y: 260, onlyId: 7 });
    // A click is judged by where it was, once, whatever the plan made of it.
    lessonClick({ x: 370, y: 270 });
    expect(lessonAim(() => m, 900, 300)?.onlyId).toBe(7);
    expect(lessonAim(() => m, 900, 300)).toBeNull();
    expect(lessonPull(150)).toBe(far.pullPx);
    expect(far.pullPx).toBeGreaterThan(peek.pullPx);
  });
});

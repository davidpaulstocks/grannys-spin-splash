import { describe, expect, it } from 'vitest';

import {
  SPINNER_HIT_RING_PADDING,
  pickAimLock,
  pickVisitorLock,
  resolveShotLock,
  spinnersForShot,
} from '../../src/utils/shotLock';

interface Disc {
  id: string;
  x: number;
  y: number;
  r: number;
}

const GRANNY = { x: 640, y: 536 };
const RADIUS = 45;
const ROW_XS = [243, 508, 773, 1038];
const bodyR = (s: Disc): number => s.r;
const WALL: Disc[] = [220, 400].flatMap((y) =>
  ROW_XS.map((x) => ({ id: `${x},${y}`, x, y, r: RADIUS })),
);

/** Flies a straight shot from Granny to `aim` and returns what it meets first. */
function firstHit(
  aim: { x: number; y: number },
  spinners: readonly Disc[],
  visitor: { x: number; y: number; r: number } | null,
): string | null {
  const len = Math.hypot(aim.x - GRANNY.x, aim.y - GRANNY.y);
  const steps = Math.ceil(len);
  for (let i = 0; i <= steps; i++) {
    const x = GRANNY.x + ((aim.x - GRANNY.x) * i) / steps;
    const y = GRANNY.y + ((aim.y - GRANNY.y) * i) / steps;
    // Visitors are tested first, as WaterCollisions does.
    if (visitor && Math.hypot(x - visitor.x, y - visitor.y) < visitor.r) return 'visitor';
    for (const s of spinners) {
      if (Math.hypot(x - s.x, y - s.y) < s.r + SPINNER_HIT_RING_PADDING) return s.id;
    }
  }
  return null;
}

describe('a shot aimed at a visitor', () => {
  const blockers = [243, 1038].map((x) => ({ x, y: 310, aimRadius: 90, r: 90 }));

  it('is spent on a front-row instrument when it may hit every instrument (the bug)', () => {
    const grazed = blockers.map((b) => firstHit(b, WALL, b));
    // At least one of the two outer blockers is shadowed by a nearer instrument on the line.
    expect(grazed.some((hit) => hit !== 'visitor' && hit !== null)).toBe(true);
  });

  it.each(blockers)('reaches the blocker at x=$x when locked onto it', (b) => {
    const lock = resolveShotLock(true, false);
    expect(lock).toBe('visitor');
    expect(spinnersForShot(lock, null, WALL, GRANNY, bodyR)).toEqual([]);
    expect(firstHit(b, spinnersForShot(lock, null, WALL, GRANNY, bodyR), b)).toBe('visitor');
  });
});

describe('a shot aimed at an instrument', () => {
  it('is only ever tested against that instrument, whatever is in front', () => {
    const back = WALL.find((s) => s.id === '1038,220') as Disc;
    const lock = resolveShotLock(false, true);
    expect(spinnersForShot(lock, back, WALL, back, bodyR)).toEqual([back]);
    expect(firstHit(back, spinnersForShot(lock, back, WALL, back, bodyR), null)).toBe(back.id);
  });
});

describe('a free shot (free aim)', () => {
  const free = resolveShotLock(false, false);

  it.each([
    [640, 310],
    [375, 310],
  ])('in a gap at (%i, %i) has no instrument candidates and flies to its point', (x, y) => {
    expect(spinnersForShot(free, null, WALL, { x, y }, bodyR)).toEqual([]);
    expect(firstHit({ x, y }, [], null)).toBeNull();
  });

  it('is not eaten by an instrument on the way (gap point behind the front row)', () => {
    // (508, 310) is between rows; the line from Granny passes near row-400 discs.
    expect(spinnersForShot(free, null, WALL, { x: 508, y: 310 }, bodyR)).toEqual([]);
  });

  it('with the aim point inside a body may hit that instrument only', () => {
    const hit = spinnersForShot(free, null, WALL, { x: 508 + 20, y: 220 }, bodyR);
    expect(hit.map((s) => s.id)).toEqual(['508,220']);
  });
});

describe('pickVisitorLock', () => {
  const near = { x: 243, y: 310, aimRadius: 90 };
  const far = { x: 1038, y: 310, aimRadius: 90 };

  it('returns the visitor whose ring holds the aim point', () => {
    expect(pickVisitorLock(260, 330, [far, near], 8)).toBe(near);
  });

  it('returns null when the aim is on no visitor', () => {
    expect(pickVisitorLock(640, 100, [far, near], 8)).toBeNull();
    expect(pickVisitorLock(640, 100, [], 8)).toBeNull();
  });

  it('picks the nearer of two overlapping rings', () => {
    const a = { x: 300, y: 300, aimRadius: 90 };
    const b = { x: 340, y: 300, aimRadius: 90 };
    expect(pickVisitorLock(330, 300, [a, b], 0)).toBe(b);
  });
});

describe('reach: a treat near the pointer takes the aim', () => {
  const body = { x: 400, y: 300, r: 45 };
  const treat = { x: 480, y: 300, aimRadius: 30, reach: 110 };

  it('takes an aim point within its reach when the pointer is on no instrument', () => {
    // 100 px from the treat, 180 px from the instrument.
    expect(pickVisitorLock(580, 300, [treat], 16, [body])).toBe(treat);
  });

  it('does not take a pointer that is inside an instrument body', () => {
    // 70 px from the treat (inside its reach, outside its ring) and 10 px from the instrument's centre.
    expect(pickVisitorLock(410, 300, [treat], 16, [body])).toBeNull();
  });

  it('always takes a pointer inside its own ring, even over an instrument', () => {
    expect(pickVisitorLock(440, 300, [treat], 16, [body])).toBe(treat);
  });

  it('leaves the aim alone beyond the reach, and a visitor with no reach keeps its ring only', () => {
    expect(pickVisitorLock(600, 300, [treat], 16, [body])).toBeNull();
    const blocker = { x: 480, y: 300, aimRadius: 30 };
    expect(pickVisitorLock(580, 300, [blocker], 16, [body])).toBeNull();
  });
});

describe('pickAimLock: the Golden Spinner takes the aim before instruments', () => {
  const tuning = { margin: 16, bonusPad: 12, bonusReach: 90 };
  const body = { x: 400, y: 300, r: 45 };
  // 65 px from the instrument's centre: the closest a Golden Spinner is placed.
  const golden = { x: 465, y: 300, r: 28 };

  it('takes a pointer on the golden spinner even where an instrument would have captured it', () => {
    // 45 px from the golden centre: outside its ring (28 + 12), inside its reach,
    // and on the far side from the instrument, so no body holds the pointer.
    expect(pickAimLock({ x: 510, y: 300 }, [], golden, [body], tuning)).toEqual({
      kind: 'bonus',
      bonus: golden,
    });
    // Right on it, overlapping the instrument's capture ring (54 px): still the golden one.
    expect(pickAimLock({ x: 450, y: 300 }, [], golden, [body], tuning)?.kind).toBe('bonus');
  });

  it('leaves a pointer that is inside an instrument body, away from the golden ring', () => {
    expect(pickAimLock({ x: 410, y: 300 }, [], golden, [body], tuning)).toBeNull();
  });

  it('gives the aim to whichever of a visitor and the golden spinner is nearer', () => {
    const visitor = { x: 560, y: 300, aimRadius: 40 };
    expect(pickAimLock({ x: 540, y: 300 }, [visitor], golden, [body], tuning)?.kind).toBe(
      'visitor',
    );
    expect(pickAimLock({ x: 480, y: 300 }, [visitor], golden, [body], tuning)?.kind).toBe('bonus');
  });

  it('is a plain visitor lock when no golden spinner is out', () => {
    const visitor = { x: 560, y: 300, aimRadius: 40 };
    expect(pickAimLock({ x: 540, y: 300 }, [visitor], null, [body], tuning)).toEqual({
      kind: 'visitor',
      visitor,
    });
  });
});

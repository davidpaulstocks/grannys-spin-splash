import { describe, expect, it } from 'vitest';
import { EventConductor } from '../../src/scenes/concert/events/eventConductor';
import {
  BIG_EVENT_SPACING_MS,
  FIRST_FRONT_S,
  FRONT_LENGTH_MS,
  type BigEventKind,
} from '../../src/scenes/concert/events/weather.data';
import {
  allowedKinds,
  nextFrontGapMs,
  pickFront,
} from '../../src/scenes/concert/events/weatherRules';

function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Ev {
  kind: BigEventKind;
  start: number;
  end: number;
}

/** 30 minutes at 250 ms; menace comes in a block from 600 to 700 s; a gramophone is requested often. */
function simulate(seed: number): Ev[] {
  const rng = mulberry(seed);
  const c = new EventConductor(rng);
  const events: Ev[] = [];
  for (let t = 0; t <= 1_800_000; t += 250) {
    const menaceOut = t >= 600_000 && t < 700_000;
    const f = c.update(t, { placeIndex: 3, playMs: t, menaceOut });
    if (f) events.push({ kind: f.kind, start: t, end: t + f.lengthMs });
    else if (t % 7000 === 0 && c.register(t, { kind: 'gramophone', menaceOut }, 8000)) {
      events.push({ kind: 'gramophone', start: t, end: t + 8000 });
    }
  }
  return events;
}

describe('weather rules', () => {
  it('first front is rain at 50 s', () => {
    const c = new EventConductor(mulberry(1));
    const ctx = { placeIndex: 3, playMs: 0, menaceOut: false };
    expect(c.update(49_750, ctx)).toBeNull();
    const f = c.update(FIRST_FRONT_S * 1000, ctx);
    expect(f?.kind).toBe('rain');
    expect(f?.lengthMs).toBe(FRONT_LENGTH_MS.rain);
  });

  it('gates kinds by place and play time', () => {
    expect(allowedKinds({ placeIndex: 0, playMs: 0, menaceOut: false, first: false })).toEqual([
      'rain',
    ]);
    expect(
      allowedKinds({ placeIndex: 0, playMs: 180_000, menaceOut: false, first: false }),
    ).toContain('rainbow');
    expect(allowedKinds({ placeIndex: 1, playMs: 0, menaceOut: false, first: false })).toContain(
      'heatwave',
    );
    expect(
      allowedKinds({ placeIndex: 1, playMs: 0, menaceOut: false, first: false }),
    ).not.toContain('goldenHour');
    expect(allowedKinds({ placeIndex: 2, playMs: 0, menaceOut: false, first: false })).toContain(
      'goldenHour',
    );
    expect(allowedKinds({ placeIndex: 2, playMs: 0, menaceOut: true, first: false })).not.toContain(
      'heatwave',
    );
  });

  it('always rain when first, and gaps are 80 to 110 s', () => {
    expect(pickFront({ placeIndex: 9, playMs: 1e6, menaceOut: false, first: true }, () => 0)).toBe(
      'rain',
    );
    const rng = mulberry(5);
    for (let i = 0; i < 200; i++) {
      const g = nextFrontGapMs(rng);
      expect(g).toBeGreaterThanOrEqual(80_000);
      expect(g).toBeLessThanOrEqual(110_000);
    }
  });

  it('never overlaps and keeps the gaps in a 30-minute schedule', () => {
    for (const seed of [1, 2, 3, 42]) {
      const ev = simulate(seed);
      expect(ev.length).toBeGreaterThan(10);
      expect(ev[0].kind === 'rain' || ev[0].kind === 'gramophone').toBe(true);
      for (let i = 1; i < ev.length; i++) {
        expect(ev[i].start).toBeGreaterThanOrEqual(ev[i - 1].end);
        expect(ev[i].start - ev[i - 1].start).toBeGreaterThanOrEqual(BIG_EVENT_SPACING_MS);
      }
    }
  });

  it('no heatwave while a menace is on', () => {
    for (const seed of [1, 2, 3, 42, 99]) {
      for (const e of simulate(seed)) {
        if (e.kind === 'heatwave') expect(e.start < 600_000 || e.start >= 700_000).toBe(true);
      }
    }
    const c = new EventConductor(() => 0);
    expect(c.mayStart(0, { kind: 'heatwave', menaceOut: true })).toBe(false);
    expect(c.mayStart(0, { kind: 'rain', menaceOut: true })).toBe(true);
  });

  it('offers the gramophone slot API', () => {
    const c = new EventConductor(mulberry(7));
    expect(c.register(1000, { kind: 'gramophone', menaceOut: false }, 8000)).toBe(true);
    expect(c.running).toBe('gramophone');
    expect(c.mayStart(5000, { kind: 'guestStar', menaceOut: false })).toBe(false);
    c.end('gramophone');
    expect(c.mayStart(5000, { kind: 'guestStar', menaceOut: false })).toBe(false);
    expect(c.mayStart(21_000, { kind: 'guestStar', menaceOut: false })).toBe(true);
  });
});

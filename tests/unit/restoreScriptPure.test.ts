import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { BEAT_GAP_MS, MAX_FADED_VISIBLE } from '../../src/scenes/restore/restore.data';
import type { Beat, BeatKind, CastState } from '../../src/scenes/restore/restore.types';
import { fullBandOf, musiciansFor } from '../../src/scenes/restore/restoreState';
import { BeatQueue } from '../../src/scenes/restore/script/beatQueue';
import {
  openLoopRule,
  wantsInView,
  type LoopSnapshot,
} from '../../src/scenes/restore/script/openLoopRule';
import {
  busShouldArrive,
  hiddenInVerse,
  padlockDue,
  seatsToShow,
  stagePlan,
  verseOf,
} from '../../src/scenes/restore/script/stagePlan';

const PLACES = MAP_PLACES.map((p, i) => ({
  id: p.id,
  index: i,
  musicians: musiciansFor(i, fullBandOf(p.id)),
}));

describe('stagePlan across all places', () => {
  it('has 25 places', () => expect(PLACES).toHaveLength(25));

  it('keeps the Garden at marks 3, 5, 8', () => {
    expect(stagePlan(0, 8).marks).toEqual([3, 5, 8]);
  });

  for (const p of PLACES) {
    it(`${p.id}: three contiguous verses covering the whole band`, () => {
      const plan = stagePlan(p.index, p.musicians);
      expect(plan.verses).toHaveLength(3);
      expect(plan.verses[0]?.from).toBe(0);
      expect(plan.verses[2]?.to).toBe(p.musicians);
      plan.verses.forEach((v, i) => {
        expect(v.to).toBeGreaterThanOrEqual(v.from);
        if (i > 0) expect(v.from).toBe(plan.verses[i - 1]?.to);
      });
      for (let seat = 0; seat < p.musicians; seat++) {
        const v = plan.verses[verseOf(plan, seat)];
        expect(seat >= (v?.from ?? 0) && seat < (v?.to ?? 0)).toBe(true);
      }
    });

    it(`${p.id}: never shows more faded than the limit, whatever is back`, () => {
      const plan = stagePlan(p.index, p.musicians);
      for (let stage = 0; stage < 3; stage++) {
        const verse = plan.verses[stage];
        if (!verse) continue;
        for (let back = 0; back <= verse.to; back++) {
          const states: CastState[] = Array.from({ length: p.musicians }, (_, seat) =>
            seat < back ? 'back' : seat < verse.to ? 'hidden' : 'hidden',
          );
          const shown = seatsToShow(plan, stage, p.index, states);
          const limit =
            back === 0
              ? MAX_FADED_VISIBLE.opening
              : p.index === 0
                ? MAX_FADED_VISIBLE.firstPlace
                : MAX_FADED_VISIBLE.later;
          expect(shown.length).toBeLessThanOrEqual(limit);
          for (const seat of shown) {
            expect(seat).toBeGreaterThanOrEqual(verse.from);
            expect(seat).toBeLessThan(verse.to);
          }
        }
      }
    });
  }

  it('counts faded already on stage against the room', () => {
    const plan = stagePlan(2, 12);
    const states: CastState[] = ['back', 'faded', 'soaking', 'faded', ...Array(8).fill('hidden')];
    expect(seatsToShow(plan, 0, 2, states)).toEqual([]);
    expect(hiddenInVerse(plan, 0, states)).toBe(true);
  });

  it('has the padlock due at each mark and the bus after the second', () => {
    const plan = stagePlan(0, 8);
    expect(padlockDue(plan, 0, 2)).toBe(false);
    expect(padlockDue(plan, 0, 3)).toBe(true);
    expect(padlockDue(plan, 2, 8)).toBe(true);
    expect(padlockDue(plan, 3, 8)).toBe(false);
    expect(busShouldArrive(plan, 1, 6)).toBe(false);
    expect(busShouldArrive(plan, 2, 5)).toBe(false);
    expect(busShouldArrive(plan, 2, 6)).toBe(true);
    expect(busShouldArrive(stagePlan(0, 3), 2, 3)).toBe(true);
  });
});

function beat(kind: BeatKind, ms: number, log: string[], afterMs?: number): Beat {
  return {
    kind,
    ms,
    closes: false,
    ...(afterMs === undefined ? {} : { afterMs }),
    run: () => log.push(`run:${kind}`),
  };
}

describe('BeatQueue', () => {
  it('runs beats one at a time with the gap between them', () => {
    const marks: { kind: string; phase: string; at: number }[] = [];
    let clock = 0;
    const q = new BeatQueue({
      onStart: (b) => marks.push({ kind: b.kind, phase: 's', at: clock }),
      onEnd: (b) => marks.push({ kind: b.kind, phase: 'e', at: clock }),
    });
    const log: string[] = [];
    q.enqueue(beat('padlock', 1500, log));
    q.enqueue(beat('breath', 2500, log));
    q.enqueue(beat('fadeIn', 0, log));
    for (let i = 0; i < 400; i++) {
      clock += 50;
      q.update(50);
    }
    expect(log).toEqual(['run:padlock', 'run:breath', 'run:fadeIn']);
    let open = 0;
    let lastEnd = Number.NEGATIVE_INFINITY;
    for (const m of marks) {
      if (m.phase === 's') {
        expect(open).toBe(0);
        expect(m.at - lastEnd).toBeGreaterThanOrEqual(BEAT_GAP_MS);
        open++;
      } else {
        open--;
        lastEnd = m.at;
      }
    }
    expect(open).toBe(0);
  });

  it('holds a beat back by its afterMs and lets a ready beat go first', () => {
    const q = new BeatQueue({ onStart: () => undefined, onEnd: () => undefined });
    const log: string[] = [];
    q.enqueue(beat('twist', 0, log, 3000));
    q.enqueue(beat('fadeIn', 0, log));
    q.update(100);
    expect(log).toEqual(['run:fadeIn']);
    q.update(2000);
    expect(log).toEqual(['run:fadeIn']);
    q.update(1000);
    expect(log).toEqual(['run:fadeIn', 'run:twist']);
  });

  it('stands still for a zero delta and reports busy while a beat holds the stage', () => {
    const q = new BeatQueue({ onStart: () => undefined, onEnd: () => undefined });
    q.enqueue(beat('padlock', 1000, []));
    q.update(0);
    expect(q.busy).toBe(true);
    q.update(999);
    expect(q.busy).toBe(true);
    q.update(2);
    expect(q.busy).toBe(false);
  });

  it('flushes everything, including beats queued by a beat', () => {
    const log: string[] = [];
    const q = new BeatQueue({ onStart: () => undefined, onEnd: () => undefined });
    q.enqueue({
      kind: 'padlock',
      ms: 1500,
      closes: true,
      run: () => {
        log.push('a');
        q.enqueue(beat('breath', 2500, log, 9999));
      },
    });
    expect(q.flush()).toBe(2);
    expect(log).toEqual(['a', 'run:breath']);
    expect(q.pending).toBe(0);
  });
});

const BASE: LoopSnapshot = { faded: 0, giftWaiting: false, leader: 'caged', bus: 'away' };

describe('openLoopRule', () => {
  it('lists wants most urgent first', () => {
    expect(wantsInView({ faded: 1, giftWaiting: true, leader: 'open', bus: 'parked' })).toEqual([
      'fadedMusician',
      'wrappedGift',
      'cagedLeader',
      'nextAnimalOnBus',
    ]);
    expect(wantsInView({ ...BASE, leader: 'back' })).toEqual([]);
  });

  it('lets a padlock close while the cage is still shut', () => {
    expect(openLoopRule('padlock', BASE)).toMatchObject({ ok: true, want: 'cagedLeader' });
  });

  it('asks for the bus before the bandleader is back, then is satisfied', () => {
    const open: LoopSnapshot = { ...BASE, leader: 'open' };
    expect(openLoopRule('leaderBack', open, true)).toEqual({
      ok: false,
      want: null,
      fix: 'arriveBus',
    });
    expect(openLoopRule('leaderBack', { ...open, bus: 'parked' }, true).ok).toBe(true);
  });

  it('finds a want after the cage opens and when the bus leaves', () => {
    expect(openLoopRule('cageOpen', BASE).want).toBe('cagedLeader');
    expect(openLoopRule('busLeaves', { ...BASE, leader: 'back', bus: 'boarding' })).toMatchObject({
      ok: true,
      want: 'nextAnimalOnBus',
    });
  });

  it('fails a close with nothing left to want', () => {
    expect(openLoopRule('sky', { ...BASE, leader: 'back' }).ok).toBe(false);
  });
});

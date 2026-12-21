import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  BEAT_GAP_MS,
  BREATH_MS,
  MAX_FADED_VISIBLE,
  STAGE_MARKS_FIRST_PLACE,
} from '../../src/scenes/restore/restore.data';
import type {
  BeatKind,
  BusState,
  CastMember,
  RestorePorts,
  RestoreRun,
} from '../../src/scenes/restore/restore.types';
import { RestoreBus } from '../../src/scenes/restore/restoreBus';
import { fullBandOf, musiciansFor } from '../../src/scenes/restore/restoreState';
import { StageDirector } from '../../src/scenes/restore/script/StageDirector';

const STEP_MS = 50;
const SOAK_EVERY_MS = 400;
const GIFT_OPEN_AFTER_MS = 1000;
const LIMIT_MS = 600_000;

interface Walk {
  beats: { kind: BeatKind; phase: 'start' | 'end'; at: number; want: string | null }[];
  padlocksAtBack: number[];
  maxFaded: number[];
  maxFadedLimit: number[];
  finished: boolean;
  gifts: string[];
  skyFloods: number;
  bus: BusState;
}

/** Plays a whole place with fake ports and a quick player who soaks the first faded musician every 400 ms. */
function walk(placeIndex: number, musicians: number): Walk {
  const bus = new RestoreBus();
  const run = {
    placeId: `p${placeIndex}`,
    placeIndex,
    musicians,
    stage: 0,
    padlocks: 0,
    leader: 'caged',
    bus: 'away',
    leaving: false,
  } as unknown as RestoreRun;
  const members: CastMember[] = Array.from({ length: musicians }, (_, seat) => ({
    seat,
    size: 'medium',
    x: seat,
    y: 0,
    r: 10,
    state: 'hidden',
    soak: 0,
  }));
  const out: Walk = {
    beats: [],
    padlocksAtBack: [],
    maxFaded: [],
    maxFadedLimit: [],
    finished: false,
    gifts: [],
    skyFloods: 0,
    bus: 'away',
  };
  let giftWaiting = false;
  let giftOfferedAt = 0;
  let clock = 0;
  const backCount = (): number => members.filter((m) => m.state === 'back').length;
  const ports = {
    cast: {
      members,
      backCount,
      show(seats: readonly number[]) {
        for (const s of seats) if (members[s]?.state === 'hidden') members[s].state = 'faded';
        bus.emit('fadeIn', { seats });
      },
    },
    leader: {
      hop: () => undefined,
      padlockBeat: () => undefined,
      openCage() {
        run.leader = 'open';
        bus.emit('cageOpen');
      },
    },
    gifts: {
      get waiting() {
        return giftWaiting;
      },
      offer(reason: string) {
        out.gifts.push(reason);
        giftWaiting = true;
        giftOfferedAt = clock;
      },
    },
    travel: {
      get state() {
        return run.bus;
      },
      arrive() {
        if (run.bus === 'away') {
          run.bus = 'parked';
          bus.emit('busArrived');
        }
      },
      board() {
        run.bus = 'boarding';
        bus.emit('busBoarding');
      },
      leave() {
        if (run.bus === 'leaving') return;
        run.bus = 'leaving';
        out.finished = true;
      },
    },
    wash: {
      floodBand() {
        out.skyFloods++;
      },
    },
  } as unknown as RestorePorts;
  const director = new StageDirector({ run, bus, ports });
  const want = (): string | null => director.wantInView();
  bus.on('beat', (e) => out.beats.push({ ...e, at: clock, want: want() }));
  bus.on('padlock', () => out.padlocksAtBack.push(backCount()));
  director.start();
  bus.emit('openingDone');
  let nextSoak = SOAK_EVERY_MS;
  while (clock < LIMIT_MS && !out.finished) {
    clock += STEP_MS;
    director.update(clock, STEP_MS);
    const faded = members.filter((m) => m.state === 'faded' || m.state === 'soaking').length;
    out.maxFaded.push(faded);
    out.maxFadedLimit.push(
      backCount() === 0
        ? MAX_FADED_VISIBLE.opening
        : placeIndex === 0
          ? MAX_FADED_VISIBLE.firstPlace
          : MAX_FADED_VISIBLE.later,
    );
    if (giftWaiting && clock - giftOfferedAt >= GIFT_OPEN_AFTER_MS) {
      giftWaiting = false;
      bus.emit('giftOpened', { gunId: 'x' });
    }
    if (run.leader === 'open' && clock >= nextSoak) {
      run.leader = 'back';
      bus.emit('leaderBack');
    }
    if (clock >= nextSoak) {
      nextSoak = clock + SOAK_EVERY_MS;
      const m = members.find((x) => x.state === 'faded');
      if (m) {
        m.state = 'back';
        m.soak = 1;
        bus.emit('back', { member: m });
      }
    }
  }
  out.bus = run.bus;
  return out;
}

const PLACES = MAP_PLACES.map((p, i) => ({
  id: p.id,
  index: i,
  musicians: musiciansFor(i, fullBandOf(p.id)),
}));

describe('the stage director walks every place', () => {
  for (const p of PLACES) {
    it(`${p.id}: one thing at a time, every padlock, a want always in view`, () => {
      const w = walk(p.index, p.musicians);
      expect(w.finished).toBe(true);
      w.maxFaded.forEach((n, i) => expect(n).toBeLessThanOrEqual(w.maxFadedLimit[i] ?? 0));
      const starts = w.beats.filter((b) => b.phase === 'start');
      const kinds = starts.map((b) => b.kind);
      expect(kinds.filter((k) => k === 'padlock')).toHaveLength(3);
      expect(w.skyFloods).toBe(1);
      expect(kinds).toContain('busArrives');
      expect(kinds.indexOf('busArrives')).toBeLessThan(kinds.indexOf('leaderBack'));
      const order = ['padlock', 'cageOpen', 'leaderBack', 'chorus', 'busLeaves'];
      expect(kinds.filter((k) => order.includes(k)).slice(-5)).toEqual(order);
      let open = false;
      let lastEnd = Number.NEGATIVE_INFINITY;
      for (const b of w.beats) {
        if (b.phase === 'start') {
          expect(open).toBe(false);
          expect(b.at - lastEnd).toBeGreaterThanOrEqual(BEAT_GAP_MS - 1);
          open = true;
        } else {
          open = false;
          lastEnd = b.at;
          expect(b.want).not.toBeNull();
        }
      }
      expect(w.bus).toBe('leaving');
    });
  }

  it('Garden: marks 3, 5, 8, a gift at the first padlock and one at the finale', () => {
    const w = walk(0, 8);
    expect(w.padlocksAtBack).toEqual([...STAGE_MARKS_FIRST_PLACE]);
    expect(w.gifts).toEqual(['padlock', 'finale']);
  });

  it('Garden: the beats come in the order of the plan', () => {
    const w = walk(0, 8);
    const kinds = w.beats.filter((b) => b.phase === 'start').map((b) => b.kind);
    const collapsed = kinds.filter((k, i) => k !== kinds[i - 1] && k !== 'fadeIn');
    expect(collapsed).toEqual([
      'padlock',
      'breath',
      'padlock',
      'breath',
      'busArrives',
      'padlock',
      'cageOpen',
      'leaderBack',
      'chorus',
      'busLeaves',
    ]);
    const breath = w.beats.find((b) => b.kind === 'breath' && b.phase === 'start');
    const breathEnd = w.beats.find((b) => b.kind === 'breath' && b.phase === 'end');
    expect((breathEnd?.at ?? 0) - (breath?.at ?? 0)).toBeGreaterThanOrEqual(BREATH_MS - 1);
  });
});

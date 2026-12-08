import { describe, expect, it } from 'vitest';

import {
  busyScale,
  callGainMultiplier,
  duckSeconds,
  EntrancePlanner,
  entranceDuckLevel,
  exemptChannels,
  playingShare,
  softLimit,
  spotlightDuckLevel,
  sprayLift,
  sprayPitch,
} from '../../src/audio/orchestra/entrance';
import {
  ENTRANCE_CALL_CEILING,
  ENTRANCE_CALL_GAIN,
  ENTRANCE_CALL_KNEE,
  ENTRANCE_DUCK,
  ENTRANCE_MAX_QUEUED,
  SPOTLIGHT_DUCK_BUSY,
  SPRAY_BUSY_LIFT,
  SPRAY_TOP_MIDI,
} from '../../src/audio/orchestra/entrance.data';
import { seatChannel, sprayChannel } from '../../src/audio/orchestra/conductorTuning';

const BEAT = 0.5;

describe('how busy the band is', () => {
  it('counts the share playing, leaving the newcomer out', () => {
    expect(playingShare([1, 1, 0, 0])).toBe(0.5);
    expect(playingShare([1, 1, 1, 1], 0)).toBe(0.75);
    expect(playingShare([])).toBe(0);
  });

  it('is nothing below a quarter, full from three quarters, and rises between', () => {
    expect(busyScale(0)).toBe(0);
    expect(busyScale(0.25)).toBe(0);
    expect(busyScale(0.5)).toBeCloseTo(0.5);
    expect(busyScale(0.75)).toBe(1);
    expect(busyScale(1)).toBe(1);
  });

  it('leaves a sparse band alone and goes to the full numbers on a busy one', () => {
    expect(entranceDuckLevel(0)).toBe(1);
    expect(entranceDuckLevel(1)).toBe(ENTRANCE_DUCK);
    expect(callGainMultiplier(0)).toBe(1);
    expect(callGainMultiplier(1)).toBe(ENTRANCE_CALL_GAIN);
    expect(sprayLift(0)).toBe(1);
    expect(sprayLift(1)).toBe(SPRAY_BUSY_LIFT);
    expect(spotlightDuckLevel(0.5, 0)).toBe(0.5);
    expect(spotlightDuckLevel(0.5, 1)).toBe(SPOTLIGHT_DUCK_BUSY);
  });

  it('only ever deepens as the band fills', () => {
    let last = 1;
    for (let share = 0; share <= 1; share += 0.05) {
      const level = entranceDuckLevel(busyScale(share));
      expect(level).toBeLessThanOrEqual(last + 1e-9);
      last = level;
    }
  });
});

describe('the call gain soft limit', () => {
  it('leaves gains up to the knee untouched and never passes the ceiling', () => {
    expect(softLimit(0.4)).toBe(0.4);
    expect(softLimit(ENTRANCE_CALL_KNEE)).toBe(ENTRANCE_CALL_KNEE);
    expect(softLimit(10)).toBeLessThanOrEqual(ENTRANCE_CALL_CEILING);
    expect(softLimit(1.2)).toBeGreaterThan(softLimit(1));
    expect(softLimit(1.2)).toBeLessThan(1.2);
  });
});

describe('a squirt on a busy band', () => {
  it('goes an octave up when busy and the instrument reaches, never past the top', () => {
    expect(sprayPitch(60, 0)).toBe(60);
    expect(sprayPitch(60, 1)).toBe(72);
    expect(sprayPitch(SPRAY_TOP_MIDI - 3, 1)).toBe(SPRAY_TOP_MIDI - 3);
    expect(sprayPitch(0, 1)).toBe(0);
  });
});

describe('the newcomer is exempt from its own duck', () => {
  it('names its seat and spray channels as the ones left out', () => {
    expect(exemptChannels(seatChannel(4), sprayChannel(4))).toEqual(['seat:4', 'spray:4']);
  });
});

describe('the entrance queue', () => {
  function planner() {
    const p = new EntrancePlanner();
    p.setGrid(0, BEAT);
    return p;
  }

  it('plays the first entrance at once, with its duck', () => {
    const event = planner().request(1, 'in', 2, 1);
    expect(event).toMatchObject({ seat: 1, kind: 'in', time: 2, duck: true });
  });

  it('queues one that arrives while the duck sounds, to the next beat after it', () => {
    const p = planner();
    p.request(1, 'in', 2, 1);
    expect(p.request(2, 'in', 2.1, 1)).toBeNull();
    expect(p.waiting).toBe(1);
    const over = 2 + duckSeconds(BEAT);
    expect(p.release(over - 0.2)).toEqual([]);
    const [next] = p.release(over + BEAT);
    expect(next?.seat).toBe(2);
    expect(next?.time).toBeGreaterThanOrEqual(over);
    expect(next?.time).toBeLessThan(over + BEAT);
    expect((next?.time ?? 0) / BEAT).toBeCloseTo(Math.round((next?.time ?? 0) / BEAT));
    expect(next?.duck).toBe(true);
  });

  it('holds at most three, and the rest play their call without the duck', () => {
    const p = planner();
    p.request(0, 'in', 1, 1);
    for (let i = 1; i <= ENTRANCE_MAX_QUEUED; i++) expect(p.request(i, 'in', 1.1, 1)).toBeNull();
    const overflow = p.request(9, 'in', 1.1, 1);
    expect(overflow).toMatchObject({ seat: 9, duck: false });
    expect(p.waiting).toBe(ENTRANCE_MAX_QUEUED);
  });

  it('never has two ducks at once', () => {
    const p = planner();
    p.request(0, 'in', 1, 1);
    for (let i = 1; i <= 3; i++) p.request(i, 'in', 1.05, 1);
    const events = p.release(1000);
    expect(events).toHaveLength(3);
    for (let i = 1; i < events.length; i++) {
      const gap = (events[i]?.time ?? 0) - (events[i - 1]?.time ?? 0);
      expect(gap).toBeGreaterThanOrEqual(duckSeconds(BEAT) - 1e-6);
    }
  });

  it('forgets the queued entrances when a Splash Frenzy starts', () => {
    const p = planner();
    p.request(0, 'in', 1, 1);
    p.request(1, 'in', 1.1, 1);
    p.request(2, 'full', 1.2, 1);
    expect(p.cancelQueued()).toBe(2);
    expect(p.waiting).toBe(0);
    expect(p.release(1000)).toEqual([]);
  });

  it('lets a later entrance play at once when the earlier duck is over', () => {
    const p = planner();
    p.request(0, 'in', 1, 1);
    const later = p.request(1, 'full', 1 + duckSeconds(BEAT) + 0.01, 1);
    expect(later).toMatchObject({ kind: 'full', duck: true });
  });
});

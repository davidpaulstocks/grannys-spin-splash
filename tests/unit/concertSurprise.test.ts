import { describe, expect, it } from 'vitest';

import { breakPadlock } from '../../src/scenes/concert/concertState';
import { DisclosureGate } from '../../src/scenes/concert/surprise/disclosure';
import {
  DISCLOSURE_GAP_MS,
  DISCLOSURE_WINDOW_MS,
} from '../../src/scenes/concert/surprise/disclosure.data';
import { menusOpen } from '../../src/scenes/concert/surprise/menuRules';
import { pacedShown } from '../../src/scenes/concert/surprise/pacedShown';
import { SoundProbe, SOUND_PROBE_MS } from '../../src/scenes/concert/surprise/soundProbe';
import {
  LADDER_END_MS,
  SURPRISE_LADDER,
  SURPRISE_MIN_GAP_MS,
} from '../../src/scenes/concert/surprise/surprise.data';
import {
  FRESH_LADDER,
  ladderActive,
  stepLadder,
} from '../../src/scenes/concert/surprise/surpriseRules';
import { SaveManager } from '../../src/systems/SaveManager';

const open = (): boolean => true;

describe('the surprise ladder', () => {
  it('has gaps of 30 to 90 s, starts no sooner than 45 s with a treat, and ends in the first five minutes or so', () => {
    expect(SURPRISE_LADDER[0]?.kind).toBe('treat');
    SURPRISE_LADDER.forEach((step, i) => {
      const before = SURPRISE_LADDER[i - 1];
      if (before) {
        expect(step.atMs - before.atMs).toBeGreaterThanOrEqual(SURPRISE_MIN_GAP_MS);
        expect(step.atMs - before.atMs).toBeLessThanOrEqual(90_000);
      }
    });
    expect(SURPRISE_LADDER[0]?.atMs).toBeGreaterThanOrEqual(45_000);
    expect(SURPRISE_MIN_GAP_MS).toBeGreaterThanOrEqual(30_000);
    expect(SURPRISE_LADDER.length).toBeGreaterThanOrEqual(6);
  });

  it('fires the first rung when it is due and nothing is in the way', () => {
    const first = SURPRISE_LADDER[0];
    expect(
      stepLadder(FRESH_LADDER, { liveMs: 1000, blocked: false, padlocks: 3, gateOpen: open }).fire,
    ).toBeNull();
    const r = stepLadder(FRESH_LADDER, {
      liveMs: (first?.atMs ?? 0) + 1,
      blocked: false,
      padlocks: 3,
      gateOpen: open,
    });
    expect(r.fire?.kind).toBe(first?.kind);
    expect(r.state.next).toBe(1);
  });

  it('holds the first rung until the second padlock is broken', () => {
    const base = { liveMs: 100_000, blocked: false, gateOpen: open };
    expect(stepLadder(FRESH_LADDER, { ...base, padlocks: 1 }).fire).toBeNull();
    expect(stepLadder(FRESH_LADDER, { ...base, padlocks: 2 }).fire?.kind).toBe('treat');
  });

  it('waits while something big is on stage, and never asks the gate before a rung is due', () => {
    let asked = 0;
    const gateOpen = (): boolean => {
      asked++;
      return true;
    };
    stepLadder(FRESH_LADDER, { liveMs: 100, blocked: false, padlocks: 3, gateOpen });
    expect(asked).toBe(0);
    const late = (SURPRISE_LADDER[0]?.atMs ?? 0) + 5000;
    expect(
      stepLadder(FRESH_LADDER, { liveMs: late, blocked: true, padlocks: 3, gateOpen }).fire,
    ).toBeNull();
    expect(asked).toBe(0);
    expect(
      stepLadder(FRESH_LADDER, { liveMs: late, blocked: false, padlocks: 3, gateOpen: () => false })
        .fire,
    ).toBeNull();
  });

  it('keeps a minimum gap between rungs even when the clock is far ahead', () => {
    const a = stepLadder(FRESH_LADDER, {
      liveMs: 200_000,
      blocked: false,
      padlocks: 3,
      gateOpen: open,
    });
    expect(a.fire).not.toBeNull();
    const soon = stepLadder(a.state, {
      liveMs: 200_000 + SURPRISE_MIN_GAP_MS - 1,
      blocked: false,
      padlocks: 3,
      gateOpen: open,
    });
    expect(soon.fire).toBeNull();
    const later = stepLadder(a.state, {
      liveMs: 200_000 + SURPRISE_MIN_GAP_MS,
      blocked: false,
      padlocks: 3,
      gateOpen: open,
    });
    expect(later.fire).not.toBeNull();
  });

  it('climbs every rung in order and then stops', () => {
    let state = FRESH_LADDER;
    const kinds: string[] = [];
    for (let t = 0; t < LADDER_END_MS; t += 1000) {
      const r = stepLadder(state, { liveMs: t, blocked: false, padlocks: 3, gateOpen: open });
      if (r.fire) kinds.push(r.fire.kind);
      state = r.state;
    }
    expect(kinds).toEqual(SURPRISE_LADDER.map((s) => s.kind));
    expect(ladderActive(state, 1000)).toBe(false);
    expect(ladderActive(FRESH_LADDER, LADDER_END_MS)).toBe(false);
    expect(ladderActive(FRESH_LADDER, 1000)).toBe(true);
  });
});

describe('the disclosure gate', () => {
  it('lets the first thing in at once and the next only a gap later', () => {
    const g = new DisclosureGate();
    expect(g.allow('seat', 0)).toBe(true);
    expect(g.allow('blaster', 1000)).toBe(false);
    expect(g.allow('blaster', DISCLOSURE_GAP_MS - 1)).toBe(false);
    expect(g.allow('blaster', DISCLOSURE_GAP_MS)).toBe(true);
  });

  it('never shows two new things within a gap of each other in the first window', () => {
    const g = new DisclosureGate();
    const appeared: number[] = [];
    const kinds = ['seat', 'blaster', 'rate', 'prize'] as const;
    const seen = new Set<string>();
    for (let t = 0; t < DISCLOSURE_WINDOW_MS; t += 100) {
      for (const k of kinds) {
        if (!seen.has(k) && g.allow(k, t)) {
          seen.add(k);
          appeared.push(t);
        }
      }
    }
    expect(appeared).toHaveLength(kinds.length);
    for (let i = 1; i < appeared.length; i++) {
      expect((appeared[i] ?? 0) - (appeared[i - 1] ?? 0)).toBeGreaterThanOrEqual(DISCLOSURE_GAP_MS);
    }
  });

  it('serves an earlier kind that is waiting before a later one', () => {
    const g = new DisclosureGate();
    g.allow('seat', 0);
    expect(g.allow('blaster', 100)).toBe(false);
    expect(g.allow('prize', 100)).toBe(false);
    expect(g.allow('prize', DISCLOSURE_GAP_MS)).toBe(false);
    expect(g.allow('blaster', DISCLOSURE_GAP_MS)).toBe(true);
    expect(g.allow('prize', DISCLOSURE_GAP_MS * 2)).toBe(true);
  });

  it('remembers what has appeared, and lets everything in after the window', () => {
    const g = new DisclosureGate();
    g.allow('seat', 0);
    expect(g.allow('seat', 5)).toBe(true);
    expect(g.allow('prize', DISCLOSURE_WINDOW_MS)).toBe(true);
    expect(g.allow('event', DISCLOSURE_WINDOW_MS)).toBe(true);
  });

  it('counts each surprise as a new appearance', () => {
    const g = new DisclosureGate();
    expect(g.allow('event', 0)).toBe(true);
    expect(g.allow('event', 1000)).toBe(false);
    expect(g.allow('event', DISCLOSURE_GAP_MS)).toBe(true);
  });

  it('holds the buy bar back through pacedShown', () => {
    const g = new DisclosureGate();
    const shown = { musician: true, blaster: true };
    const first = pacedShown(shown, (k) => g.allow(k, 0));
    expect(first).toEqual({ musician: true, blaster: false });
    const later = pacedShown(shown, (k) => g.allow(k, DISCLOSURE_GAP_MS));
    expect(later).toEqual({ musician: true, blaster: true });
  });
});

describe('menus and sound', () => {
  it('opens the menus only after a first place is restored', () => {
    const save = new SaveManager().load();
    expect(menusOpen(save)).toBe(false);
    const garden = 'garden';
    let s = save;
    for (let i = 0; i < 3; i++) s = breakPadlock(s, garden);
    expect(menusOpen(s)).toBe(true);
  });

  it('asks about sound once, ten seconds in', () => {
    const p = new SoundProbe();
    expect(p.check(SOUND_PROBE_MS - 1, () => true)).toBeNull();
    expect(p.check(SOUND_PROBE_MS, () => false)).toBe(false);
    expect(p.check(SOUND_PROBE_MS + 5000, () => true)).toBeNull();
    expect(new SoundProbe().check(20_000, () => true)).toBe(true);
  });
});

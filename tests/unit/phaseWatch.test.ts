import { describe, expect, it } from 'vitest';
import {
  PHASES,
  STILL_MS,
  StillWatch,
  currentPhase,
  installLeaveMarker,
  phaseFor,
  setCurrentPhase,
  type PhaseSnapshot,
} from '../../src/systems/phaseWatch';
import { BreakthroughSession, breakthroughSession } from '../../src/systems/btSession';

const base: PhaseSnapshot = {
  mode: 'play',
  winActive: false,
  lent: false,
  open: false,
  boss: false,
  wavePhase: 'run',
};

describe('phaseFor', () => {
  it('names each phase, a card or the win outranking play', () => {
    expect(phaseFor(base)).toBe('wave');
    expect(phaseFor({ ...base, wavePhase: 'breather' })).toBe('between');
    expect(phaseFor({ ...base, open: true })).toBe('open');
    expect(phaseFor({ ...base, lent: true })).toBe('lent');
    expect(phaseFor({ ...base, boss: true, lent: true })).toBe('boss');
    expect(phaseFor({ ...base, mode: 'results' })).toBe('card');
    expect(phaseFor({ ...base, mode: 'results', winActive: true, boss: true })).toBe('win');
    expect(PHASES).toHaveLength(7);
  });
});

describe('StillWatch', () => {
  it('names a phase once after 3 s with no shot, never again', () => {
    const w = new StillWatch();
    expect(w.frame(16, 'wave', 0)).toBeNull();
    expect(w.frame(STILL_MS - 100, 'wave', 0)).toBeNull();
    expect(w.frame(200, 'wave', 0)).toBe('wave');
    expect(w.frame(STILL_MS * 2, 'wave', 0)).toBeNull();
  });
  it('a shot or a change of phase restarts the quiet', () => {
    const w = new StillWatch();
    w.frame(16, 'boss', 0);
    expect(w.frame(2500, 'boss', 0)).toBeNull();
    expect(w.frame(2500, 'boss', 1)).toBeNull();
    expect(w.frame(2500, 'boss', 1)).toBeNull();
    expect(w.frame(600, 'boss', 1)).toBe('boss');
    expect(w.frame(16, 'card', 1)).toBeNull();
    expect(w.frame(STILL_MS, 'card', 1)).toBe('card');
  });
  it('does not name the open, lent or nothing-to-name phases', () => {
    const w = new StillWatch();
    for (const ph of ['open', 'lent'] as const) {
      w.frame(16, ph, 0);
      expect(w.frame(STILL_MS * 2, ph, 0)).toBeNull();
    }
  });
});

describe('the session survives a scene restart', () => {
  it('is one object for the page, so the survival clock never restarts at a world', () => {
    expect(breakthroughSession()).toBe(breakthroughSession());
    expect(breakthroughSession()).toBeInstanceOf(BreakthroughSession);
  });
  it('keeps counting live time across frames from different scenes', () => {
    const s = breakthroughSession();
    const before = s.liveMs;
    s.frame(500, true);
    breakthroughSession().frame(500, true);
    expect(breakthroughSession().liveMs - before).toBe(1000);
  });
});

describe('the leave marker', () => {
  it('reports once, in the phase last seen, on pagehide', () => {
    const seen: string[] = [];
    const off = installLeaveMarker((p) => seen.push(p));
    setCurrentPhase('boss');
    expect(currentPhase()).toBe('boss');
    window.dispatchEvent(new Event('pagehide'));
    setCurrentPhase('card');
    window.dispatchEvent(new Event('pagehide'));
    expect(seen).toEqual(['boss']);
    off();
  });
});

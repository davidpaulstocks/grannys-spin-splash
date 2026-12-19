import { describe, expect, it, vi } from 'vitest';

import { leadAimPoint, setLeadGain } from '../../src/entities/waterParticle/leadAim';
import {
  EARLY_END_MS,
  EARLY_FIRST_WAVE_MS,
  EARLY_PAY_BUDGET_SHARE,
  EARLY_POPUPS,
  EARLY_WAVE_GAP_MS,
  EARLY_WAVE_NOTES,
  LEAD_ASSIST_GAIN,
  POPUP_LATE_DROP_MS,
} from '../../src/scenes/concert/motion/early/early.data';
import {
  clipToBudget,
  duePopup,
  earlyPayBudget,
  earlyPayScale,
  earlyWaveNotes,
  earlyWaves,
  gardenPace,
  leadGainAt,
  popupsActive,
} from '../../src/scenes/concert/motion/early/earlyScript';
import { popupLaunches, peaksSpacedOut } from '../../src/scenes/concert/motion/early/popupRules';
import { FIRST_WAVE_MS } from '../../src/scenes/concert/motion/wave/flyer.data';
import { buildWave, pointAt, seeded } from '../../src/scenes/concert/motion/wave/flyerRules';
import { openingFlyers, stepFlyers } from '../../src/scenes/concert/motion/wave/flyerSchedule';
import { CONCERT_ECONOMY } from '../../src/scenes/concert/concertEconomy';
import { visitorScale } from '../../src/scenes/show/showRules';
import { POPUP_PAY_SHARE } from '../../src/scenes/concert/motion/early/early.data';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

const AREA = { x: 140, y: 150, width: 1000, height: 360 };
const BEAT = 60000 / 96;

describe('the first-minute script', () => {
  it('the first pop-up lands within ten seconds, then every 12 to 30 s, easing in', () => {
    expect(EARLY_POPUPS[0]?.atMs).toBeLessThanOrEqual(10_000);
    EARLY_POPUPS.forEach((p, i) => {
      expect(p.atMs).toBeLessThan(EARLY_END_MS);
      if (i > 0) expect(p.atMs - (EARLY_POPUPS[i - 1]?.atMs ?? 0)).toBeGreaterThanOrEqual(12_000);
    });
    expect(EARLY_POPUPS[0]?.kind).toBe('lob');
    expect(EARLY_POPUPS[0]?.hitScale).toBeGreaterThan(EARLY_POPUPS[4]?.hitScale ?? 9);
    expect(EARLY_POPUPS[0]?.upS).toBeGreaterThan(EARLY_POPUPS[3]?.upS ?? 9);
    expect(new Set(EARLY_POPUPS.map((p) => p.kind)).size).toBe(5);
  });
  it('is only the Garden, and only while it is early', () => {
    expect(popupsActive(0, 10)).toBe(true);
    expect(popupsActive(0, EARLY_END_MS)).toBe(false);
    expect(popupsActive(1, 10)).toBe(false);
    expect(duePopup(1, 10_000_000, 0).spec).toBeNull();
  });
  it('hands out pop-ups in order, once due, and drops one that waited too long', () => {
    expect(duePopup(0, 1000, 0).spec).toBeNull();
    expect(duePopup(0, 6000, 0).spec?.kind).toBe('lob');
    expect(duePopup(0, 6000, 1).spec).toBeNull();
    const late = duePopup(0, 6000 + POPUP_LATE_DROP_MS + 1, 0);
    expect(late).toEqual({ spec: null, dropped: true });
    expect(duePopup(0, 100_000, EARLY_POPUPS.length).spec).toBeNull();
  });
  it('never asks for two peaks within a second, and keeps every throw inside the screen', () => {
    EARLY_POPUPS.forEach((spec, step) => {
      const launches = popupLaunches(spec, step, AREA, BEAT, seeded(step + 3));
      expect(launches.length).toBe(spec.kind === 'pair' ? 2 : 1);
      expect(peaksSpacedOut(launches)).toBe(true);
      for (const l of launches) {
        expect(l.popup).toBe(true);
        expect(l.hitScale).toBe(spec.hitScale);
        const peak = pointAt(l, l.peakMs);
        if (l.kind === 'lob') {
          expect(peak.y).toBeGreaterThan(AREA.y - 40);
          expect(peak.x).toBeGreaterThan(AREA.x);
          expect(peak.x).toBeLessThan(AREA.x + AREA.width);
        }
      }
    });
  });
  it('the Garden throws its first wave at about half a minute, then every 35 to 45 s, 3 then 4 then 5', () => {
    expect(FIRST_WAVE_MS.garden).toBe(EARLY_FIRST_WAVE_MS);
    expect(EARLY_FIRST_WAVE_MS).toBeGreaterThanOrEqual(25_000);
    expect(EARLY_FIRST_WAVE_MS).toBeLessThanOrEqual(30_000);
    expect([...EARLY_WAVE_NOTES]).toEqual([3, 4, 5, 5]);
    let clock = openingFlyers(0);
    const r = seeded(5);
    const sent: number[] = [];
    for (let ms = 0; ms < 190_000; ms += 100) {
      const s = stepFlyers(
        clock,
        { playMs: ms, blocked: false, waveOut: false, singleOut: false },
        r,
      );
      clock = s.clock;
      if (s.send === 'wave') sent.push(ms);
    }
    expect(sent[0]).toBeGreaterThanOrEqual(EARLY_FIRST_WAVE_MS);
    expect(sent.length).toBeGreaterThanOrEqual(4);
    sent.slice(1).forEach((t, i) => {
      const gap = t - (sent[i] ?? 0);
      expect(gap).toBeGreaterThanOrEqual(EARLY_WAVE_GAP_MS.min - 100);
      expect(gap).toBeLessThanOrEqual(EARLY_WAVE_GAP_MS.max + 100);
    });
    expect(earlyWaveNotes(0, 0, 3)).toBe(3);
    expect(earlyWaveNotes(0, 2, 3)).toBe(5);
    expect(earlyWaveNotes(0, 9, 3)).toBe(3);
    expect(earlyWaveNotes(4, 1, 4)).toBe(4);
    expect(earlyWaves(0, 100_000)).toBe(true);
    expect(earlyWaves(0, 200_000)).toBe(false);
  });
  it('an early wave spaces its peaks a second apart and eases its hits', () => {
    const wave = buildWave(0, AREA, BEAT, seeded(2), { notes: 5, spacingMs: 1000, hitScale: 1.3 });
    expect(wave).toHaveLength(5);
    expect(peaksSpacedOut(wave)).toBe(true);
    expect(wave.every((l) => l.hitScale === 1.3)).toBe(true);
  });
});

describe('the near-miss lead assist', () => {
  it('leads further for the first minute, then eases to the usual', () => {
    expect(leadGainAt(0, 0)).toBe(LEAD_ASSIST_GAIN);
    expect(leadGainAt(0, 59_000)).toBe(LEAD_ASSIST_GAIN);
    expect(leadGainAt(0, 75_000)).toBeLessThan(LEAD_ASSIST_GAIN);
    expect(leadGainAt(0, 75_000)).toBeGreaterThan(1);
    expect(leadGainAt(0, 200_000)).toBe(1);
    expect(leadGainAt(3, 10)).toBe(1);
  });
  it('moves the aim 1.4 times as far ahead', () => {
    const target = { x: 0, y: 0 };
    const go = (gain: number): number =>
      leadAimPoint(
        { x: 0, y: 500 },
        target,
        target,
        () => ({ x: 20, y: 0 }),
        () => 0.5,
        gain,
      ).x;
    expect(go(1)).toBeCloseTo(20);
    expect(go(1.4)).toBeCloseTo(28);
    setLeadGain(1.4);
    expect(
      leadAimPoint(
        { x: 0, y: 500 },
        target,
        target,
        () => ({ x: 20, y: 0 }),
        () => 0.5,
      ).x,
    ).toBeCloseTo(28);
    setLeadGain(1);
  });
});

describe('the economy holds', () => {
  const prices = [2, 3, 4, 5].map((s) => CONCERT_ECONOMY.seatPrice('garden', s));
  const total = prices.reduce((a, b) => a + b, 0);
  it('early events can pay at most a quarter of the Garden, however well they are hit', () => {
    const budget = earlyPayBudget(prices);
    expect(budget).toBeLessThanOrEqual(Math.floor(total * EARLY_PAY_BUDGET_SHARE));
    let spent = 0;
    for (let i = 0; i < 200; i++) spent += clipToBudget(1000, spent, budget);
    expect(spent).toBeLessThanOrEqual(budget);
    expect(clipToBudget(5, budget, budget)).toBe(0);
  });
  it('a single pop-up pays a few coins, scaled down early and whole after two and a half minutes', () => {
    const third = visitorScale(5, 1);
    const early = Math.round(third * POPUP_PAY_SHARE * earlyPayScale(0, 10_000));
    expect(early).toBeGreaterThanOrEqual(1);
    expect(early).toBeLessThan(prices[0] ?? 0);
    expect(earlyPayScale(0, 10_000)).toBeLessThan(0.4);
    expect(earlyPayScale(0, 150_000)).toBe(1);
    expect(earlyPayScale(2, 0)).toBe(1);
  });
});

describe('the Garden pace', () => {
  it('is gentle with one, rises with every seat to a cap, and big ones are slow', () => {
    expect(gardenPace(1, 1)).toBeLessThan(gardenPace(5, 1));
    expect(gardenPace(50, 1)).toBeLessThanOrEqual(1.1);
    expect(gardenPace(5, 1.5)).toBeLessThan(gardenPace(1, 1));
  });
});

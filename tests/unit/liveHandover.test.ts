import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
vi.mock('../../src/poki', () => ({
  gameplayStart: () => calls.push('start'),
  gameplayStop: () => calls.push('stop'),
  measure: () => undefined,
}));
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

import { handoverMs } from '../../src/scenes/concert/bus/handoverTimeline';
import { concertHudLayout, type HudView } from '../../src/scenes/concert/concertHudLayout';
import { pauseRect } from '../../src/scenes/concert/keepOut';
import { pillBox } from '../../src/scenes/concert/concertLeaderSpot';
import { lingerMs } from '../../src/scenes/concert/complete/completeRules';
import {
  LIVE_PRESS_STRIP_MS,
  LIVE_SKIP_SPEED,
  STRIP,
  STRIP_PHASES,
} from '../../src/scenes/concert/live/live.data';
import {
  LIVE_PLAYABLE_BUDGET_MS,
  liveHandoverMs,
  playableAtMs,
  stripEndsAtMs,
  stripMs,
} from '../../src/scenes/concert/live/liveTimeline';
import { roadDots, stripLayout } from '../../src/scenes/concert/live/liveStripLayout';
import { adoptCarried, carryPlay, endCarried } from '../../src/scenes/concert/playCarry';
import { startPlay, stopPlay } from '../../src/scenes/show/showState';

/** A view of `w` by `h` logical px, centred on the 1280x720 design box like the live one. */
function viewOf(w: number, h: number): HudView {
  return {
    left: (1280 - w) / 2,
    right: (1280 + w) / 2,
    top: (720 - h) / 2,
    bottom: (720 + h) / 2,
    portrait: h > w,
  };
}

const SCREENS: readonly [number, number][] = [
  [1280, 720],
  [1560, 720],
  [720, 1280],
  [720, 1560],
  [1040, 1280],
];

describe('the live hand-over timeline', () => {
  it('has a 3.5 s strip', () => {
    expect(stripMs()).toBe(3500);
    expect(
      STRIP_PHASES.inMs + STRIP_PHASES.driveMs + STRIP_PHASES.arriveMs + STRIP_PHASES.outMs,
    ).toBe(3500);
  });

  it('is live and playable inside 3.5 s of the overlay opening for every place when the next place is built in time', () => {
    for (let n = 1; n <= 24; n++) {
      const c = { stampMs: lingerMs(n), buildMs: 900, pressAtMs: null };
      expect(playableAtMs(c)).toBeLessThanOrEqual(LIVE_PLAYABLE_BUDGET_MS);
      expect(playableAtMs(c)).toBe(lingerMs(n));
    }
  });

  it('is far quicker than the map ride it replaces, from the third padlock to playing', () => {
    for (let n = 1; n <= 24; n++) {
      const old = handoverMs({
        first: n === 1,
        chest: n === 1,
        lingerMs: lingerMs(n),
        pressAtMs: null,
      });
      const live = liveHandoverMs({ stampMs: lingerMs(n), buildMs: 900, pressAtMs: null });
      expect(live).toBeLessThan(old);
    }
  });

  it('waits for a slow build but never plays before the next place exists', () => {
    expect(playableAtMs({ stampMs: 1200, buildMs: 2600, pressAtMs: null })).toBe(2600);
  });

  it('ends the strip 3.5 s after the place is live, with no press', () => {
    const c = { stampMs: 1200, buildMs: 800, pressAtMs: null };
    expect(stripEndsAtMs(c)).toBe(1200 + 3500);
  });

  it('a press during the strip ends it within 0.4 s', () => {
    const c = { stampMs: 1200, buildMs: 800, pressAtMs: 1500 };
    expect(stripEndsAtMs(c) - 1500).toBeLessThanOrEqual(LIVE_PRESS_STRIP_MS);
    // And a press during the stamp makes the whole scene quick.
    const early = { stampMs: 1200, buildMs: 800, pressAtMs: 400 };
    expect(playableAtMs(early)).toBeLessThan(1200);
    expect(stripEndsAtMs(early) - playableAtMs(early)).toBeLessThanOrEqual(LIVE_PRESS_STRIP_MS);
    expect(stripMs() / LIVE_SKIP_SPEED).toBeLessThanOrEqual(LIVE_PRESS_STRIP_MS);
  });

  it('a press never lengthens anything', () => {
    for (const at of [0, 300, 900, 1300, 2500, 4000]) {
      const base = { stampMs: 1200, buildMs: 800, pressAtMs: null };
      const pressed = { ...base, pressAtMs: at };
      expect(playableAtMs(pressed)).toBeLessThanOrEqual(playableAtMs(base));
      expect(stripEndsAtMs(pressed)).toBeLessThanOrEqual(stripEndsAtMs(base));
    }
  });
});

describe('the strip stays clear of everything a player uses', () => {
  for (const [w, h] of SCREENS) {
    it(`on a ${w} x ${h} view: between the pill and the pause button, above the wall`, () => {
      const v = viewOf(w, h);
      const l = stripLayout(v);
      const pill = pillBox(v);
      const pause = pauseRect(v);
      expect(l.plate.x).toBeGreaterThanOrEqual(pill.x + pill.width);
      expect(l.plate.x + l.plate.width).toBeLessThanOrEqual(pause.x);
      expect(l.plate.y).toBeGreaterThanOrEqual(v.top);
      // Inside the HUD band: the wall's chairs and the thumb controls are below it.
      expect(l.plate.y + l.plate.height).toBeLessThanOrEqual(concertHudLayout(v).bandBottom);
      expect(l.plate.width).toBeLessThanOrEqual(STRIP.maxWidth);
      // Sideways it also keeps clear of the coin counter.
      if (!v.portrait)
        expect(l.plate.x + l.plate.width).toBeLessThanOrEqual(concertHudLayout(v).bankBox.x);
    });

    it(`on a ${w} x ${h} view: the bus has a road to drive and the label fits`, () => {
      const l = stripLayout(viewOf(w, h));
      expect(l.toIcon.x - l.fromIcon.x).toBeGreaterThanOrEqual(80);
      expect(l.fromIcon.x - l.size.icon / 2).toBeGreaterThanOrEqual(l.plate.x);
      expect(l.labelRight - l.labelWidth - l.size.icon).toBeGreaterThan(l.fromIcon.x);
      const dots = roadDots(l);
      expect(dots).toHaveLength(STRIP.dots);
      for (const d of dots) {
        expect(d.x).toBeGreaterThan(l.fromIcon.x);
        expect(d.x).toBeLessThan(l.toIcon.x);
      }
    });
  }
});

describe('Poki sees one unbroken stretch of play through the live hand-over', () => {
  beforeEach(() => {
    calls.length = 0;
    endCarried();
    calls.length = 0;
  });

  it('carries play from the old place to the new without a stop or a second start', () => {
    const old = { live: false };
    startPlay(old);
    carryPlay(old); // leaveByBus
    stopPlay(old); // the old place's shutdown (the restart under the stamp)
    const next = { live: false };
    expect(adoptCarried(next)).toBe(true); // begin() on the live new place
    startPlay(next);
    expect(calls).toEqual(['start']);
  });

  it('stops once for the ad at the stamp and starts once in the new place', () => {
    const old = { live: false };
    startPlay(old);
    carryPlay(old);
    endCarried(); // the commercial break between the stamp and the dissolve
    endCarried();
    const next = { live: false };
    expect(adoptCarried(next)).toBe(false);
    startPlay(next); // the first input in the new place
    expect(calls).toEqual(['start', 'stop', 'start']);
  });
});

describe('the grants are the ones the map ride gave', () => {
  it('banks the place bonus once and saves it', async () => {
    const { bankCompletion } = await import('../../src/scenes/concert/complete/bankCompletion');
    const { completionBonus } = await import('../../src/scenes/concert/complete/completeRules');
    const { saveManager } = await import('../../src/systems/SaveManager');
    const before = saveManager.load().vault;
    const banked = bankCompletion('garden', 1);
    expect(banked.vault).toBe(before);
    expect(banked.bonus).toBe(completionBonus(1));
    expect(saveManager.load().vault).toBe(before + completionBonus(1));
  });
});

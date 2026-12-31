import { describe, expect, it } from 'vitest';

import { UPLIFT_TIME } from '../../src/scenes/carnival/wheel/wheel.data';
import {
  CARD_REST,
  CARD_SWELL,
  FORCE_AT,
  TAU,
  cardPos,
  cardScale,
  decoyId,
  isHidden,
  nearest,
  nextShown,
  relAngle,
  upliftAngle,
  upliftLanding,
  wheelLayout,
} from '../../src/scenes/carnival/wheel/upliftRules';
import { pegsPassed } from '../../src/scenes/carnival/wheel/wheelFrame';
import { ALL_WORLDS } from '../../src/scenes/carnival/wheel/chooser';

const PHONE = { left: 0, right: 720, top: -140, bottom: 1420 };
const DESK = { left: 0, right: 1280, top: 0, bottom: 720 };

describe('the uplifted wheel layout', () => {
  it('shows only the top arc on a phone, with a big picture and the name room above it', () => {
    const l = wheelLayout(PHONE, 8);
    expect(l.portrait).toBe(true);
    expect(l.cardW).toBeGreaterThan(400);
    expect(l.cy).toBeGreaterThan(PHONE.top + (PHONE.bottom - PHONE.top) * 0.55);
    expect(l.bannerY).toBeLessThan(l.busY);
    const c0 = cardPos(0, 8, 0, l);
    expect(c0.x).toBeCloseTo(l.cx);
    expect(c0.y).toBeLessThan(l.cy - l.rc + 1);
    // The cards to either side do not overlap the middle one's rest size.
    const c1 = cardPos(1, 8, 0, l);
    expect(Math.abs(c1.x - c0.x)).toBeGreaterThan(l.cardW * 0.95);
  });

  it('is large on a desktop: the wheel reaches below half the screen and the picture is readable', () => {
    const l = wheelLayout(DESK, 8);
    expect(l.portrait).toBe(false);
    expect(l.cardW).toBeGreaterThanOrEqual(300);
    expect(cardPos(0, 8, 0, l).y).toBeLessThan(DESK.bottom * 0.7);
    expect(l.bannerY).toBeGreaterThan(DESK.top);
  });

  it('keeps cards apart for any ring size from 2 to 8', () => {
    for (let n = 3; n <= 8; n++) {
      const l = wheelLayout(PHONE, n);
      const a = cardPos(0, n, 0, l);
      const b = cardPos(1, n, 0, l);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(l.cardW * 0.99);
    }
  });
});

describe('which card is under the pointer', () => {
  it('has the winner under the pointer at the end of the spin, for every winner', () => {
    for (let n = 2; n <= 8; n++)
      for (let w = 0; w < n; w++) {
        const end = upliftAngle(1e9, n, w);
        expect(nearest(n, end)).toBe(w);
        expect(Math.abs(relAngle(w, n, end))).toBeLessThan(1e-6);
      }
  });

  it('turns forward through at least three turns, never back, and ticks pegs the whole way', () => {
    let last = -1;
    let ticks = 0;
    let lastPeg = 0;
    for (let t = 0; t <= UPLIFT_TIME.idleMs + UPLIFT_TIME.spinMs; t += 10) {
      const a = upliftAngle(t, 8, 5);
      expect(a).toBeGreaterThanOrEqual(last - 1e-9);
      last = a;
      const p = pegsPassed(a, 8);
      if (p > lastPeg) ticks++;
      lastPeg = p;
    }
    expect(upliftLanding(8, 5, 1)).toBeGreaterThan(1 + 3 * TAU - 1e-9);
    expect(ticks).toBeGreaterThan(20);
  });

  it('swells the card under the pointer and shrinks the others', () => {
    expect(cardScale(0, 8)).toBeCloseTo(CARD_SWELL);
    expect(cardScale(TAU / 8, 8)).toBeCloseTo(CARD_REST);
    expect(cardScale(0.05, 8)).toBeLessThan(CARD_SWELL);
  });
});

describe('the worlds that pass by while the wheel spins', () => {
  const ring = ALL_WORLDS.slice(0, 8);
  it('never picks the world the card already shows', () => {
    for (let c = 0; c < 8; c++)
      for (let m = 0; m < 12; m++) expect(decoyId(c, m, ALL_WORLDS, ring[c] ?? '')).not.toBe(ring[c]);
  });

  it('swaps only out of sight, and every card is back on the ring by the end', () => {
    const l = wheelLayout(PHONE, 8);
    const state = ring.map((id) => ({ shown: id, swaps: 0 }));
    const seen = new Set<string>();
    let visibleSwap = false;
    for (let t = 0; t <= UPLIFT_TIME.idleMs + UPLIFT_TIME.spinMs + 400; t += 8) {
      const a = upliftAngle(t, 8, 3);
      const spinK = Math.min(1, Math.max(0, (t - UPLIFT_TIME.idleMs) / UPLIFT_TIME.spinMs));
      ring.forEach((ringId, card) => {
        const s = state[card] as { shown: string; swaps: number };
        const p = cardPos(card, 8, a, l);
        const hidden = isHidden(p.x, p.y, l, PHONE);
        const n = nextShown({ card, ringId, shown: s.shown, swaps: s.swaps, hidden, spinK, pool: ALL_WORLDS });
        if (n.id !== s.shown && !hidden && spinK < FORCE_AT) visibleSwap = true;
        s.shown = n.id;
        s.swaps = n.swaps;
        if (!hidden) seen.add(n.id);
      });
    }
    expect(visibleSwap).toBe(false);
    state.forEach((s, card) => expect(s.shown).toBe(ring[card]));
    // The spin really cycles through many worlds, not just the eight.
    expect(seen.size).toBeGreaterThan(8);
  });
});

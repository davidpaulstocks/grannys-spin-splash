import { beforeEach, describe, expect, it } from 'vitest';

import {
  AFFORD_CUE,
  FRESH_MEMO,
  affordCue,
  markOffered,
  mayOpenByItself,
  observeAfford,
  type AffordMemo,
} from '../../src/scenes/carnival/shop/afford/affordCueRules';
import { affordSession } from '../../src/scenes/carnival/shop/afford/affordSession';
import { CtaBrain, type CtaFacts } from '../../src/scenes/carnival/shop/cta/ctaRules';
import { CTA } from '../../src/scenes/carnival/shop/cta/cta.data';
import { BUY } from '../../src/scenes/carnival/shop/shop.data';
import { ReadyGate } from '../../src/scenes/carnival/unlock/ReadyGate';

const GAP = BUY.minGapMs;
const ask = (memo: AffordMemo, over: Partial<Parameters<typeof affordCue>[0]> = {}) => ({
  memo,
  sinceBuyMs: Infinity,
  sinceBigCueMs: Infinity,
  minGapMs: GAP,
  stageTaken: false,
  ...over,
});

describe('affordability cues: carried or earned', () => {
  it('counts a launcher already affordable when the session begins as carried, never earned', () => {
    const m = observeAfford(FRESH_MEMO, 'hose', true);
    expect(m.earned).toBe(false);
    expect(observeAfford(m, 'hose', true).earned).toBe(false);
    expect(affordCue(ask(m))).toBe('calm');
  });

  it('earns it only when the gold crosses the price during play', () => {
    let m = observeAfford(FRESH_MEMO, 'hose', false);
    m = observeAfford(m, 'hose', false);
    expect(m.earned).toBe(false);
    m = observeAfford(m, 'hose', true);
    expect(m.earned).toBe(true);
    expect(affordCue(ask(m))).toBe('big');
  });

  it('carries the next launcher in after a purchase when the gold left over already pays for it', () => {
    let m = observeAfford(FRESH_MEMO, 'hose', false);
    m = observeAfford(m, 'hose', true);
    expect(m.earned).toBe(true);
    m = observeAfford(m, 'shark', true);
    expect(m.earned).toBe(false);
    expect(m.offered).toBe(false);
  });

  it('forgets an earned launcher when the gold falls below its price', () => {
    let m = observeAfford(observeAfford(FRESH_MEMO, 'hose', false), 'hose', true);
    m = observeAfford(m, 'hose', false);
    expect(m.earned).toBe(false);
    expect(affordCue(ask(m))).toBe('none');
  });
});

describe('affordability cues: when and how loud', () => {
  const earned = observeAfford(observeAfford(FRESH_MEMO, 'hose', false), 'hose', true);

  it('offers nothing while the stage is taken or within the purchase gap', () => {
    expect(affordCue(ask(earned, { stageTaken: true }))).toBe('none');
    expect(affordCue(ask(earned, { sinceBuyMs: GAP - 1 }))).toBe('none');
    expect(affordCue(ask(earned, { sinceBuyMs: GAP }))).toBe('big');
  });

  it('gives a launcher one big cue, and at most one big cue a minute', () => {
    expect(affordCue(ask(markOffered(earned)))).toBe('calm');
    expect(affordCue(ask(earned, { sinceBigCueMs: AFFORD_CUE.bigEveryMs - 1 }))).toBe('calm');
    expect(affordCue(ask(earned, { sinceBigCueMs: AFFORD_CUE.bigEveryMs }))).toBe('big');
  });

  it('lets only an earned launcher open by itself while the buy card is wired', () => {
    const carried = observeAfford(FRESH_MEMO, 'hose', true);
    const base = { sinceBuyMs: Infinity, sinceBigCueMs: Infinity, minGapMs: GAP, card: true };
    expect(mayOpenByItself({ ...base, memo: carried })).toBe(false);
    expect(mayOpenByItself({ ...base, memo: earned })).toBe(true);
    expect(mayOpenByItself({ ...base, memo: earned, sinceBuyMs: GAP - 1 })).toBe(false);
  });

  it('with no card, lets a carried launcher open by itself at most once a minute', () => {
    const carried = observeAfford(FRESH_MEMO, 'hose', true);
    const base = { memo: carried, sinceBuyMs: Infinity, minGapMs: GAP, card: false };
    expect(mayOpenByItself({ ...base, sinceBigCueMs: Infinity })).toBe(true);
    expect(mayOpenByItself({ ...base, sinceBigCueMs: AFFORD_CUE.bigEveryMs - 1 })).toBe(false);
  });
});

describe('affordability cues: the session', () => {
  beforeEach(() => affordSession.reset());

  it('keeps its memo across scene restarts, so a resumed world fires nothing new', () => {
    affordSession.frame(16, 'hose', true);
    expect(affordSession.cue(false)).toBe('calm');
    affordSession.offered(false);
    // A world change: a new scene, the same session, the same launcher still affordable.
    affordSession.frame(16, 'hose', true);
    expect(affordSession.cue(false)).toBe('calm');
    expect(affordSession.auto(true)).toBe(false);
  });

  it('holds the next offer for the purchase gap, counted in play', () => {
    affordSession.frame(16, 'hose', true);
    affordSession.bought(true);
    affordSession.frame(16, 'shark', true);
    expect(affordSession.cue(false)).toBe('none');
    for (let t = 0; t < GAP; t += 100) affordSession.frame(100, 'shark', true);
    expect(affordSession.cue(false)).toBe('calm');
  });

  it('counts a purchase that opened by itself as a big cue', () => {
    affordSession.frame(16, 'hose', false);
    affordSession.frame(16, 'hose', true);
    affordSession.bought(false);
    expect(affordSession.sinceBigCue()).toBe(0);
  });
});

/** Steps `b` every `f.dtMs` for `ms`. */
function run(b: CtaBrain, f: CtaFacts, ms: number): ReturnType<CtaBrain['step']>[] {
  const out = [];
  for (let t = 0; t < ms; t += f.dtMs) out.push(b.step(f));
  return out;
}

describe('the buy card when calm', () => {
  const CALM: CtaFacts = { id: 'hose', round: 0, hard: false, duck: false, dtMs: 50, calm: true };

  it('never nudges and is never let go: it rests, still holding, and comes back calmly a minute later', () => {
    const b = new CtaBrain();
    const out = run(b, CALM, CTA.settleMs + CTA.ignoreMs + 500);
    expect(out.filter((o) => o.appeared)).toHaveLength(1);
    expect(out.some((o) => o.nudge || o.gone)).toBe(false);
    expect(out.every((o) => o.hold)).toBe(true);
    expect(out.at(-1)?.shown).toBe(false);
    const rest = run(b, CALM, AFFORD_CUE.calmAgainMs + CTA.settleMs + 100);
    const back = rest.filter((o) => o.appeared);
    expect(back).toHaveLength(1);
    expect(back[0]?.again).toBe(true);
  });

  it('marks its return after a taken stage as again, so it comes back without a sound', () => {
    const b = new CtaBrain();
    const first = run(b, CALM, CTA.settleMs + 100).find((o) => o.appeared);
    expect(first?.again).toBe(false);
    b.step({ ...CALM, hard: true });
    const back = run(b, CALM, CTA.settleMs + 100).find((o) => o.appeared);
    expect(back?.again).toBe(true);
  });
});

describe('the READY gate when it may not open by itself', () => {
  it('never opens a carried launcher by itself, and READY is calm (no ring, no riser)', () => {
    const g = new ReadyGate();
    const f = {
      next: 'hose',
      share: 1,
      full: true,
      busy: false,
      sinceBuyMs: Infinity,
      emptyWall: true,
      auto: false,
    };
    for (let now = 0; now < 10000; now += 50) expect(g.step({ ...f, now })).toBeNull();
    expect(g.view.ready && g.view.calm).toBe(true);
    g.force({ x: 1, y: 2 });
    expect(g.step({ ...f, now: 10050 })).toEqual({ by: 'tap', at: { x: 1, y: 2 } });
  });
});

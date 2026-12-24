import { describe, expect, it } from 'vitest';

import { hoardShown } from '../../src/scenes/carnival/progress/hoard/hoardRules';
import { CTA } from '../../src/scenes/carnival/shop/cta/cta.data';
import { resolveBuyCtaArm } from '../../src/scenes/carnival/shop/cta/ctaArm';
import {
  CtaBrain,
  touchesCard,
  ctaRect,
  type CtaFacts,
} from '../../src/scenes/carnival/shop/cta/ctaRules';
import { BUY } from '../../src/scenes/carnival/shop/shop.data';
import { ReadyGate, type GateStep } from '../../src/scenes/carnival/unlock/ReadyGate';
import { READY } from '../../src/scenes/carnival/unlock/shared.data';

const FREE: CtaFacts = { id: 'squirter', round: 1, hard: false, duck: false, dtMs: 50 };

function run(b: CtaBrain, f: CtaFacts, ms: number): ReturnType<CtaBrain['step']>[] {
  const out = [];
  for (let t = 0; t < ms; t += f.dtMs) out.push(b.step(f));
  return out;
}

describe('the big buy button: where it stands', () => {
  const upright = { right: 720, portrait: true };
  const sideways = { right: 1280, portrait: false };

  it('is a big target, under the HUD, at the right edge, above the sling band', () => {
    for (const [v, hud, line] of [
      [upright, 380, 0.6 * 1560],
      [sideways, 250, 0.68 * 720],
    ] as const) {
      const r = ctaRect(v, hud, line);
      expect(r.h).toBeGreaterThanOrEqual(96);
      expect(r.w).toBeGreaterThanOrEqual(140);
      expect(r.y - r.h / 2).toBeGreaterThanOrEqual(hud);
      expect(r.y + r.h / 2).toBeLessThanOrEqual(line - CTA.aboveLinePx + 0.01);
      expect(r.x + r.w / 2).toBeLessThanOrEqual(v.right);
    }
  });

  it('shrinks rather than enter the sling band, never under half size', () => {
    const r = ctaRect(sideways, 300, 460);
    expect(r.y + r.h / 2).toBeLessThanOrEqual(460);
    expect(r.scale).toBeGreaterThan(0);
    const tiny = ctaRect(sideways, 440, 460);
    expect(tiny.h).toBeCloseTo(CTA.h.landscape / 2);
  });

  it('knows when a creature is behind it', () => {
    const r = ctaRect(sideways, 250, 490);
    expect(touchesCard(r, { x: r.x, y: r.y }, 10)).toBe(true);
    expect(touchesCard(r, { x: r.x - r.w / 2 - 20, y: r.y }, 40)).toBe(true);
    expect(touchesCard(r, { x: 300, y: 300 }, 60)).toBe(false);
  });
});

describe('the big buy button: when it shows', () => {
  it('appears once the stage has been free a moment, with one sound cue, and holds the bar', () => {
    const b = new CtaBrain();
    const out = run(b, FREE, CTA.settleMs + 200);
    expect(out.filter((o) => o.appeared)).toHaveLength(1);
    expect(out.at(-1)?.shown).toBe(true);
    expect(out.every((o) => o.hold)).toBe(true);
  });

  it('shows nothing and holds nothing when nothing can be bought', () => {
    const b = new CtaBrain();
    const out = run(b, { ...FREE, id: null }, 2000);
    expect(out.some((o) => o.shown || o.hold)).toBe(false);
  });

  it('hides while the stage is taken (cold open, unlock, fall, finale) and comes back after', () => {
    const b = new CtaBrain();
    run(b, FREE, 1000);
    expect(b.step({ ...FREE, hard: true }).shown).toBe(false);
    const back = run(b, FREE, CTA.settleMs + 100);
    expect(back.some((o) => o.appeared)).toBe(true);
  });

  it('never appears while ducked (a warning, a sticker), and ducks when shown', () => {
    const b = new CtaBrain();
    expect(run(b, { ...FREE, duck: true }, 3000).some((o) => o.shown)).toBe(false);
    run(b, FREE, 100);
    const d = b.step({ ...FREE, duck: true });
    expect(d.shown && d.ducked).toBe(true);
  });

  it('a tap ends it and lets the gate open', () => {
    const b = new CtaBrain();
    run(b, FREE, 1000);
    b.tap();
    const o = b.step(FREE);
    expect(o.shown).toBe(false);
    expect(o.hold).toBe(false);
  });

  it('after a tap bought one, the next waits longer before it shows', () => {
    const b = new CtaBrain();
    run(b, FREE, 1000);
    b.tap();
    const next = { ...FREE, id: 'hose' };
    run(b, { ...next, hard: true }, 1500); // the unlock moment has the stage
    expect(run(b, next, CTA.settleMs + 500).some((o) => o.shown)).toBe(false);
    expect(run(b, next, CTA.afterBuyMs).some((o) => o.appeared)).toBe(true);
  });

  it('nudges while ignored, and is let go for that launcher in that world after ignoreMs', () => {
    const b = new CtaBrain();
    const out = run(b, FREE, CTA.settleMs + CTA.ignoreMs + 500);
    expect(out.filter((o) => o.nudge).length).toBeGreaterThanOrEqual(2);
    expect(out.at(-1)?.shown).toBe(false);
    expect(out.at(-1)?.hold).toBe(false);
    expect(out.filter((o) => o.gone)).toHaveLength(1);
    // The next world offers it again.
    expect(run(b, { ...FREE, round: 2 }, CTA.settleMs + 100).some((o) => o.appeared)).toBe(true);
  });

  it('is on wherever the Carnival is played, off by arm', () => {
    expect(resolveBuyCtaArm('?verb=carnival', true)).toBe('on');
    expect(resolveBuyCtaArm('?arm=buycta:off&verb=carnival', true)).toBe('off');
  });
});

describe('the READY gate with the button', () => {
  const step = (over: Partial<GateStep> = {}): GateStep => ({
    next: 'squirter',
    share: 1,
    full: true,
    busy: false,
    now: 0,
    sinceBuyMs: Infinity,
    emptyWall: true,
    ...over,
  });

  it('holds: nothing opens by itself while the button is offered', () => {
    const g = new ReadyGate();
    g.hold = () => true;
    let opened = false;
    for (let t = 0; t < READY.waitMaxMs * 3; t += 50) if (g.step(step({ now: t }))) opened = true;
    expect(opened).toBe(false);
    expect(g.view.ready).toBe(true);
  });

  it('a tap forces the opening at the card, even inside the gap after a purchase', () => {
    const g = new ReadyGate();
    g.hold = () => true;
    g.force({ x: 1100, y: 300 });
    const o = g.step(step({ now: 10, sinceBuyMs: BUY.minGapMs / 3 }));
    expect(o).toEqual({ by: 'tap', at: { x: 1100, y: 300 } });
  });

  it('a forced opening waits for a free stage', () => {
    const g = new ReadyGate();
    g.force({ x: 1, y: 2 });
    expect(g.step(step({ now: 10, busy: true }))).toBeNull();
    expect(g.step(step({ now: 20 }))?.by).toBe('tap');
  });
});

describe('the villain hoard only shows on his bar', () => {
  const base = { spent: false, total: 1000, coldOpen: false, play: true, fight: true };
  it('shows in his fight and not before', () => {
    expect(hoardShown(base)).toBe(true);
    expect(hoardShown({ ...base, fight: false })).toBe(false);
    expect(hoardShown({ ...base, spent: true })).toBe(false);
    expect(hoardShown({ ...base, total: 0 })).toBe(false);
    expect(hoardShown({ ...base, coldOpen: true })).toBe(false);
  });
});

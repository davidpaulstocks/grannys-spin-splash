import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/poki', () => ({ measure: vi.fn() }));

import * as poki from '../../src/poki';
import { resolveBtArm, type BtFactor } from '../../src/systems/btFactors';
import * as fb from '../../src/systems/funnelBreakthrough';

const DEALT: BtFactor[] = ['chain', 'prize', 'simple', 'jeop'];
const SETTLED: BtFactor[] = ['open', 'tempo', 'fuse'];
const FACTORS: BtFactor[] = [...DEALT, ...SETTLED];
const deal = () => 'dealt';
const arm = (f: BtFactor, search: string, links = true, bt = false) =>
  resolveBtArm(f, search, links, bt, deal);

describe('how the arms are wired', () => {
  it('a bare carnival link plays core loop v2 with hearts: every factor on except the static fixtures (fuse)', () => {
    for (const f of FACTORS) expect(arm(f, '?verb=carnival')).toBe(f === 'fuse' ? 'off' : 'on');
  });
  it('lets ?arm force the fuse on, and a factor off, leaving the rest as they were', () => {
    expect(arm('fuse', '?verb=carnival&arm=fuse:on')).toBe('on');
    expect(arm('jeop', '?verb=carnival&arm=jeop:off')).toBe('off');
    expect(arm('open', '?verb=carnival&arm=jeop:off')).toBe('on');
  });
  it('deals chain, prize, simple and jeop with ?bt=deal, and leaves the settled factors as they are', () => {
    for (const f of DEALT) expect(arm(f, '?verb=carnival&bt=deal'), f).toBe('dealt');
    expect(arm('open', '?verb=carnival&bt=deal')).toBe('on');
    expect(arm('tempo', '?verb=carnival&bt=deal')).toBe('on');
    expect(arm('fuse', '?verb=carnival&bt=deal')).toBe('off');
  });
  it('?arm=v2 forces the three verb factors and nothing else; a factor named beside it wins for itself', () => {
    for (const f of ['chain', 'prize', 'simple'] as const)
      expect(arm(f, '?verb=carnival&arm=v2:off'), f).toBe('off');
    expect(arm('jeop', '?verb=carnival&arm=v2:off')).toBe('on');
    expect(arm('open', '?verb=carnival&arm=v2:off')).toBe('on');
    expect(arm('chain', '?verb=carnival&arm=v2:off,chain:on')).toBe('on');
    expect(arm('chain', '?verb=carnival&bt=deal&arm=v2:on')).toBe('on');
  });
  it('lets ?arm force a factor on outside the carnival link', () => {
    expect(arm('open', '?arm=open:on')).toBe('on');
  });
  it('is off without the link when no test is running, dealt when one is', () => {
    expect(arm('jeop', '')).toBe('off');
    expect(arm('jeop', '', true, true)).toBe('dealt');
  });
  it('ignores the carnival link in a build without test links', () => {
    expect(arm('jeop', '?verb=carnival', false)).toBe('off');
  });
  it('a plain build (no test links, no fit test) has every factor off: it cannot start the Carnival', () => {
    for (const f of FACTORS) expect(arm(f, '', false, false), f).toBe('off');
  });
  it('a fit-test build deals the four and gives the settled factors their Carnival arm', () => {
    for (const f of DEALT) expect(arm(f, '', false, true), f).toBe('dealt');
    expect(arm('open', '', false, true)).toBe('on');
    expect(arm('tempo', '', false, true)).toBe('on');
    expect(arm('fuse', '', false, true)).toBe('off');
  });
});

describe('the lanes stay inside the event-name budget', () => {
  it('uses fewer than the budget with every call the lanes make', () => {
    const measure = poki.measure as unknown as ReturnType<typeof vi.fn>;
    measure.mockClear();
    for (const r of fb.IDLE_RUNGS) fb.idleRung(r);
    for (let n = 1; n <= 12; n++) {
      fb.findFound(n);
    }
    for (const k of fb.INPUT_KINDS) fb.firstInput(k);
    for (const id of fb.PROP_IDS) fb.propUsed(id);
    for (const p of ['start', 'complete'] as const) {
      fb.exitIntent(p);
      for (const k of fb.LOOP_KINDS) fb.loopEvent(k, p);
    }
    for (const pace of [0.5, 1, 2]) fb.tempoAt30(pace);
    const names = new Set((measure.mock.calls as string[][]).map((c) => c.join('/')));
    expect(names.size).toBeLessThan(fb.MAX_EVENT_NAMES);
    expect(names.has('gong/3/start')).toBe(false);
  });
});

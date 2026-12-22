import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/poki', () => ({ measure: vi.fn() }));

import * as poki from '../../src/poki';
import { resolveBtArm, type BtFactor } from '../../src/systems/btFactors';
import * as fb from '../../src/systems/funnelBreakthrough';

const FACTORS: BtFactor[] = ['open', 'fuse', 'tempo', 'gong'];
const deal = () => 'dealt';
const arm = (f: BtFactor, search: string, links = true, bt = false) =>
  resolveBtArm(f, search, links, bt, deal);

describe('how the arms are wired', () => {
  it('turns every factor on for a bare carnival link except the static fixtures (fuse, gong)', () => {
    for (const f of FACTORS)
      expect(arm(f, '?verb=carnival')).toBe(f === 'fuse' || f === 'gong' ? 'off' : 'on');
  });
  it('lets ?arm force the fuse on, and a factor off, leaving the rest as they were', () => {
    expect(arm('fuse', '?verb=carnival&arm=fuse:on')).toBe('on');
    expect(arm('gong', '?verb=carnival&arm=gong:off')).toBe('off');
    expect(arm('open', '?verb=carnival&arm=gong:off')).toBe('on');
  });
  it('still deals the fuse with ?bt=deal', () => {
    expect(arm('fuse', '?verb=carnival&bt=deal')).toBe('dealt');
  });
  it('lets ?arm force a factor on outside the carnival link', () => {
    expect(arm('open', '?arm=open:on')).toBe('on');
  });
  it('deals for real with ?bt=deal', () => {
    expect(arm('tempo', '?verb=carnival&bt=deal')).toBe('dealt');
  });
  it('is off without the link when no test is running, dealt when one is', () => {
    expect(arm('gong', '')).toBe('off');
    expect(arm('gong', '', true, true)).toBe('dealt');
  });
  it('ignores the carnival link in a build without test links', () => {
    expect(arm('gong', '?verb=carnival', false)).toBe('off');
  });
});

describe('the lanes stay inside the event-name budget', () => {
  it('uses fewer than the budget with every call the lanes make', () => {
    const measure = poki.measure as unknown as ReturnType<typeof vi.fn>;
    measure.mockClear();
    for (const r of fb.IDLE_RUNGS) fb.idleRung(r);
    for (let n = 1; n <= 12; n++) {
      fb.gongUsed(n);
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
    expect(names.has('gong/3/start')).toBe(true);
    expect(names.has('gong/12/start')).toBe(false);
  });
});

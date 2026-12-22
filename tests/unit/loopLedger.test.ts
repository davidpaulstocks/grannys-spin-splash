import { describe, expect, it } from 'vitest';

import { LEDGER } from '../../src/scenes/carnival/ledger/ledger.data';
import { buildScript } from '../../src/scenes/carnival/ledger/ledgerScript';
import {
  checkLedger,
  horizonOf,
  ruleOpenQuestions,
  type Loop,
} from '../../src/scenes/carnival/ledger/loopLedger';

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 104729 + 1);

describe('horizons', () => {
  it('split at ten seconds and a minute', () => {
    const mk = (d: number): Loop => ({ id: 'x', kind: 'wave', openS: 0, closeS: d });
    expect(horizonOf(mk(9.9))).toBe('short');
    expect(horizonOf(mk(10))).toBe('medium');
    expect(horizonOf(mk(60))).toBe('long');
  });
});

describe('the loop ledger with fuses on', () => {
  it('has two questions open every second from 3 to 240, one of them medium or long', () => {
    for (const seed of SEEDS) {
      const bad = ruleOpenQuestions(buildScript(true, seed), LEDGER.fromS, LEDGER.toS);
      expect(bad.map((v) => v.why)).toEqual([]);
    }
  });

  it('breaks none of the four rules for any seed', () => {
    for (const seed of SEEDS) {
      const bad = checkLedger(buildScript(true, seed));
      expect(bad.map((v) => v.why)).toEqual([]);
    }
  });
});

describe('the loop ledger with fuses off', () => {
  it('fails rule 1 somewhere between 60 and 150 s: this is what the fuses are for', () => {
    const bad = checkLedger(buildScript(false)).filter((v) => v.rule === 1);
    expect(bad.some((v) => v.atS >= 60 && v.atS <= 150)).toBe(true);
  });
});

describe('the ledger catches what it should', () => {
  it('names the second at which only one loop is open', () => {
    const loops: Loop[] = [
      { id: 'a', kind: 'fuse', openS: 0, closeS: 300 },
      { id: 'b', kind: 'boss', openS: 0, closeS: 100 },
    ];
    const bad = ruleOpenQuestions(loops, 3, 240);
    expect(bad[0]?.why).toBe('at t=100 s only 1 loop(s) open');
  });
});

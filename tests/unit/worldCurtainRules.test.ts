import { describe, expect, it } from 'vitest';
import { curtainMayGo, curtainWanted } from '../../src/r3d/worlds/curtain/paperCardRules';
import { WORLDFLASH } from '../../src/worldflash/worldflash.data';

describe('world-change cover', () => {
  it('is wanted only when on and the next world has a stage', () => {
    expect(curtainWanted(true, true)).toBe(true);
    expect(curtainWanted(false, true)).toBe(false);
    expect(curtainWanted(true, false)).toBe(false);
  });
  it('stays for the minimum even when the stage is up', () => {
    expect(curtainMayGo(WORLDFLASH.minMs - 1, true, 1)).toBe(false);
    expect(curtainMayGo(WORLDFLASH.minMs, true, 1)).toBe(true);
  });
  it('waits for the old stage to go and the new one to show', () => {
    expect(curtainMayGo(800, false, 1)).toBe(false);
    expect(curtainMayGo(800, true, 0.5)).toBe(false);
  });
  it('gives up at the cap', () => {
    expect(curtainMayGo(WORLDFLASH.capMs, false, 0)).toBe(true);
  });
});

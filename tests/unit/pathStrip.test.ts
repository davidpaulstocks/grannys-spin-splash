import { describe, expect, it, vi } from 'vitest';

import { concertHudLayout } from '../../src/scenes/concert/concertHudLayout';
import { pathStripLayout, stripRight } from '../../src/scenes/concert/path/pathStripLayout';
import { stripModel } from '../../src/scenes/concert/path/pathStripRules';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

const SIZES = [
  { name: '1280x720', left: 0, right: 1280, top: 0, bottom: 720, portrait: false },
  { name: '1560x720', left: -140, right: 1420, top: 0, bottom: 720, portrait: false },
  { name: '720x1280', left: 0, right: 720, top: 0, bottom: 1280, portrait: true },
  { name: '1040x1280', left: -160, right: 880, top: 0, bottom: 1280, portrait: true },
];

function saveWithPadlocks(n: number): SaveData {
  const base = new SaveManager().load();
  return { ...base, concert: n > 0 ? { garden: { seats: 4, padlocks: n } } : {} };
}

describe('the path strip model (one pip for each padlock of the place, then the chest)', () => {
  it('starts with three empty pips', () => {
    const m = stripModel(saveWithPadlocks(0), 'garden');
    expect(m.filled).toBe(0);
    expect(m.pips.map((p) => p.kind)).toEqual(['empty', 'empty', 'empty']);
    expect(m.oneMore).toBe(false);
    expect(m.ready).toBe(false);
  });

  it('fills a pip for each padlock broken and says one more at two', () => {
    const m = stripModel(saveWithPadlocks(2), 'garden');
    expect(m.pips.map((p) => p.kind)).toEqual(['filled', 'filled', 'empty']);
    expect(m.oneMore).toBe(true);
  });

  it('is ready for the chest when all three are broken, and has no prize or record in it', () => {
    const m = stripModel(saveWithPadlocks(3), 'garden');
    expect(m.ready).toBe(true);
    expect(Object.keys(m)).not.toContain('prize');
    expect(Object.keys(m)).not.toContain('glow');
  });

  it('follows the place it is asked about, not the journey', () => {
    expect(stripModel(saveWithPadlocks(3), 'kitchen').filled).toBe(0);
  });
});

describe('the path strip layout', () => {
  for (const v of SIZES) {
    it(`stays inside the screen and clear of the income number at ${v.name}`, () => {
      const hud = concertHudLayout(v);
      const l = pathStripLayout(hud, v);
      expect(l.box.x).toBeGreaterThanOrEqual(v.left);
      expect(l.box.x + l.box.width).toBeLessThanOrEqual(v.right);
      expect(l.box.y).toBeGreaterThanOrEqual(v.top);
      if (v.portrait) {
        // Upright it has a row of its own under the HUD band (clear of the cage, the income and the pause button).
        expect(l.box.y).toBeGreaterThanOrEqual(hud.bandBottom);
        expect(l.box.y + l.box.height).toBeLessThan(v.top + (v.bottom - v.top) * 0.25);
      } else {
        expect(l.box.y + l.box.height).toBeLessThanOrEqual(hud.bandBottom + 1);
        expect(l.box.x + l.box.width).toBeLessThanOrEqual(stripRight(hud) + 0.001);
        expect(l.box.x + l.box.width).toBeLessThan(hud.bankBox.x);
      }
      // The pips run left to right and never overlap each other or the chest.
      for (let i = 1; i < l.pips.length; i++) {
        const prev = l.pips[i - 1];
        const cur = l.pips[i];
        expect((cur?.x ?? 0) - (prev?.x ?? 0)).toBeGreaterThan(l.pipSize);
      }
      const last = l.pips[l.pips.length - 1];
      expect(l.chest.x - l.chestSize / 2).toBeGreaterThan((last?.x ?? 0) + l.pipSize / 2);
    });
  }

  it('keeps every pip at a readable size at the narrowest screen', () => {
    const v = SIZES[2];
    if (!v) throw new Error('no size');
    expect(pathStripLayout(concertHudLayout(v), v).pipSize).toBeGreaterThanOrEqual(24);
  });
});

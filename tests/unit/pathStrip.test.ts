import { describe, expect, it, vi } from 'vitest';

import { concertHudLayout } from '../../src/scenes/concert/concertHudLayout';
import { pathStripLayout, stripRight } from '../../src/scenes/concert/path/pathStripLayout';
import { shakeFor, stripModel } from '../../src/scenes/concert/path/pathStripRules';
import { SHAKE_PX } from '../../src/scenes/concert/prizePath.data';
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
  return {
    ...base,
    concert: n > 0 ? { garden: { seats: 4, padlocks: n } } : {},
    prizesClaimed: [],
  };
}

/** Three Garden padlocks and one in the Kitchen: step 5 reached, its prize not yet opened. */
function kitchenFirst(): SaveData {
  return {
    ...saveWithPadlocks(0),
    concert: { garden: { seats: 4, padlocks: 3 }, kitchen: { seats: 4, padlocks: 1 } },
  };
}

describe('the path strip model', () => {
  it('starts with the free first pip filled and four empty', () => {
    const m = stripModel(saveWithPadlocks(0));
    expect(m.filled).toBe(1);
    expect(m.pips.map((p) => p.kind)).toEqual(['free', 'empty', 'empty', 'empty', 'empty']);
    expect(m.prizeStep).toBe(5);
    expect(m.oneMore).toBe(false);
  });

  it('says one more when four are filled, and glows', () => {
    const m = stripModel(saveWithPadlocks(3));
    expect(m.filled).toBe(4);
    expect(m.oneMore).toBe(true);
    expect(m.glow).toBe(true);
  });

  it('is ready when the fifth is reached and unclaimed', () => {
    const m = stripModel(kitchenFirst());
    expect(m.ready).toBe(true);
    expect(m.shakePx).toBe(SHAKE_PX[4]);
  });

  it('moves on to the next prize after a claim', () => {
    const m = stripModel({ ...kitchenFirst(), prizesClaimed: [5] });
    expect(m.prizeStep).toBe(10);
    expect(m.filled).toBe(0);
  });

  it('shakes by the table and never past its end', () => {
    for (let i = 0; i < SHAKE_PX.length; i++) expect(shakeFor(i)).toBe(SHAKE_PX[i]);
    expect(shakeFor(5)).toBe(SHAKE_PX[SHAKE_PX.length - 1]);
    expect(shakeFor(-1)).toBe(0);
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
      // The pips run left to right and never overlap each other or the record.
      for (let i = 1; i < l.pips.length; i++) {
        const prev = l.pips[i - 1];
        const cur = l.pips[i];
        expect((cur?.x ?? 0) - (prev?.x ?? 0)).toBeGreaterThan(l.pipSize);
      }
      const last = l.pips[l.pips.length - 1];
      expect(l.record.x - l.recordSize / 2).toBeGreaterThan((last?.x ?? 0) + l.pipSize / 2);
    });
  }

  it('keeps every pip at a readable size at the narrowest screen', () => {
    const v = SIZES[2];
    if (!v) throw new Error('no size');
    expect(pathStripLayout(concertHudLayout(v), v).pipSize).toBeGreaterThanOrEqual(24);
  });
});

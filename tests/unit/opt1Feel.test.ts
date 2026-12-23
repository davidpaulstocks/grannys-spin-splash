import { describe, expect, it } from 'vitest';

import {
  PADLOCK_SHOW,
  PRIZE_ART_WAIT_MS,
  PRIZE_PULSE,
  pulseAt,
  skipTo,
} from '../../src/scenes/carnival/prize/prizeRules';
import { heldSpot } from '../../src/scenes/carnival/prize/prizeSpot';
import { resizeIfChanged } from '../../src/utils/canvasRefit';

describe('a won launcher is seen arriving', () => {
  it('a chaining player cannot press the prize away before it has been held up a while', () => {
    expect(PADLOCK_SHOW.skipFromMs).toBeGreaterThanOrEqual(500);
    expect(skipTo(PADLOCK_SHOW.skipFromMs - 1, PADLOCK_SHOW)).toBe(PADLOCK_SHOW.skipFromMs - 1);
  });

  it('lands with three gold beats over about a second, fading, then stops', () => {
    expect(pulseAt(-1)).toBeNull();
    const beats = new Set<number>();
    for (let t = 0; t < PRIZE_PULSE.beats * PRIZE_PULSE.beatMs; t += 20) {
      const p = pulseAt(t);
      expect(p).not.toBeNull();
      beats.add(p?.beat ?? -1);
      expect(p?.alpha ?? 0).toBeGreaterThan(0);
      expect(p?.scale ?? 0).toBeLessThanOrEqual(1);
    }
    expect([...beats]).toEqual([0, 1, 2]);
    expect(pulseAt(PRIZE_PULSE.beats * PRIZE_PULSE.beatMs)).toBeNull();
    expect((pulseAt(0)?.alpha ?? 0) > (pulseAt(2 * PRIZE_PULSE.beatMs)?.alpha ?? 1)).toBe(true);
  });

  it('a late picture is waited for, briefly', () => {
    expect(PRIZE_ART_WAIT_MS).toBeGreaterThan(0);
    expect(PRIZE_ART_WAIT_MS).toBeLessThanOrEqual(2000);
  });

  it('is held up between its padlock and the middle of the sky', () => {
    const v = { portrait: false, centreX: 640, centreY: 360, width: 1280, height: 720 };
    const s = heldSpot(false, { x: 1100, y: 200 }, { top: 60, bottom: 460 }, v);
    expect(s.x).toBeLessThan(1100);
    expect(s.x).toBeGreaterThan(640);
    expect(s.w).toBeGreaterThanOrEqual(PADLOCK_SHOW.heldMinPx);
  });
});

describe('the canvas is resized only when its size changes', () => {
  it('a settle check of the same size does not clear the canvas', () => {
    let calls = 0;
    const game = {
      scale: {
        width: 2560,
        height: 1440,
        setGameSize(w: number, h: number) {
          calls++;
          this.width = w;
          this.height = h;
        },
      },
    } as unknown as Parameters<typeof resizeIfChanged>[0];
    expect(resizeIfChanged(game, 2560, 1440)).toBe(false);
    expect(calls).toBe(0);
    expect(resizeIfChanged(game, 2062, 1160)).toBe(true);
    expect(calls).toBe(1);
    expect(resizeIfChanged(game, 2062.4, 1160.2)).toBe(false);
  });
});

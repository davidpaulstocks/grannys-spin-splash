/** The 3D that failed once comes back: when it is given up for good, a clock that leaves out the time the page was away, the world built again, and a fast phone never taken for a slow one. */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COME_BACK_MS, FORGIVE, TICK } from '../../src/look3d/look3d.data';
import { Standing, afterSeen } from '../../src/look3d/look3d';
import { Failures, counted } from '../../src/look3d/look3dRules';
import { WaveFps } from '../../src/slowfight/slowfightRules';

describe('giving the 3D up', () => {
  it('forgives a loss now and then, and not one after another', () => {
    const f = new Failures();
    for (let i = 0; i < 20; i++)
      expect(f.forGood('context lost', i * FORGIVE.windowMs, true)).toBe(false);
    const g = new Failures();
    const said = Array.from({ length: FORGIVE.times }, (_, i) =>
      g.forGood('error', i * 1000, true),
    );
    expect(said).toEqual([...Array(FORGIVE.times - 1).fill(false), true]);
  });
  it('is at once for a slow device, or with the switch off', () => {
    expect(new Failures().forGood('slow', 0, true)).toBe(true);
    expect(new Failures().forGood('context lost', 0, false)).toBe(true);
  });
  it('counts no time the page was away', () => {
    expect(counted(250, false)).toBe(250);
    expect(counted(250, true)).toBe(0);
    expect(counted(60_000, false)).toBe(TICK.mostMs);
  });
});

describe('the page that was away', () => {
  let hidden = false;
  beforeEach(() => {
    vi.useFakeTimers();
    hidden = false;
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal('document', {
      get hidden() {
        return hidden;
      },
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('has its whole time when it is back', () => {
    const fn = vi.fn();
    afterSeen(6000, fn);
    vi.advanceTimersByTime(2000);
    hidden = true;
    vi.advanceTimersByTime(60_000);
    hidden = false;
    vi.advanceTimersByTime(3500);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  const scene = (contextLost: boolean) => {
    const emit = vi.fn();
    const off: (() => void)[] = [];
    return {
      emit,
      shutdown: () => off.forEach((f) => f()),
      it: {
        events: { once: (_: string, f: () => void) => off.push(f), off: () => undefined },
        game: { renderer: { contextLost }, events: { emit } },
      },
    };
  };

  it('has a world built again when the 3D alone lost its graphics, once for both its canvases', () => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const s = scene(false);
    const [stage, launcher] = [new Standing(), new Standing()];
    stage.left(s.it, 'context lost');
    launcher.left(s.it, 'context lost');
    vi.advanceTimersByTime(COME_BACK_MS + 1000);
    expect(s.emit).toHaveBeenCalledTimes(1);
    expect([stage.gone, launcher.gone]).toEqual(['', '']);
  });

  it("leaves it to the game's own guard when the game lost its own, or the world has gone", () => {
    const a = scene(true);
    new Standing().left(a.it, 'context lost');
    const b = scene(false);
    new Standing().left(b.it, 'context lost');
    b.shutdown();
    vi.advanceTimersByTime(10_000);
    expect(a.emit).not.toHaveBeenCalled();
    expect(b.emit).not.toHaveBeenCalled();
  });
});

describe('a fast phone is never a slow one', () => {
  const wave = (w: WaveFps, world: number, fps: number, stalls = 0): boolean => {
    for (let t = 0; t < 8000; t += 1000 / fps) w.frame(1000 / fps, false);
    for (let i = 0; i < stalls; i++) w.frame(3900, false);
    return w.waveOver(world);
  };
  it('with long stalls in every wave', () => {
    for (const fps of [30, 60, 120]) {
      const w = new WaveFps();
      for (let i = 0; i < 12; i++) expect(wave(w, 1 + Math.floor(i / 4), fps, 6)).toBe(false);
    }
  });
  it("and a world's first wave says nothing, however slow", () => {
    const w = new WaveFps();
    expect(wave(w, 1, 5)).toBe(false); // what came before it
    expect(wave(w, 1, 5)).toBe(false); // its first wave
    expect(wave(w, 1, 5)).toBe(true);
    expect(wave(w, 2, 5)).toBe(false);
    expect(wave(w, 2, 5)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';

import {
  GRAMOPHONE_CHARGE,
  GRAMOPHONE_DEPTH,
  GRAMOPHONE_TAP_RADIUS,
} from '../../src/scenes/concert/gramophone.data';
import { GhostPort } from '../../src/scenes/concert/wallBuy/GhostPort';
import type { WaterParticle } from '../../src/entities/waterParticle/WaterParticle';

function shot(x: number, y: number): WaterParticle {
  return { x, y, blockAndRecycle: () => undefined } as unknown as WaterParticle;
}

describe('the gramophone as a target', () => {
  const at = { x: 400, y: 120, radius: GRAMOPHONE_TAP_RADIUS };

  it('sits behind the water jet (depth 20)', () => {
    expect(GRAMOPHONE_DEPTH).toBeLessThan(20);
  });

  it('takes the aim like a visitor while it floats, and not once it is gone', () => {
    const port = new GhostPort(GRAMOPHONE_CHARGE);
    port.set(at, true);
    expect(port.aimPoints).toHaveLength(1);
    port.set(null, false);
    expect(port.aimPoints).toHaveLength(0);
  });

  it('one shot that lands on it pops it', () => {
    const port = new GhostPort(GRAMOPHONE_CHARGE);
    let pops = 0;
    port.onFull = () => pops++;
    port.hand = () => ({ x: 405, y: 125 });
    port.set(at, true);
    expect(port.tryBlock(shot(402, 122))).toBe(true);
    port.update(16);
    expect(pops).toBe(1);
  });

  it('a press on it pops it, a press far away does not', () => {
    const port = new GhostPort(GRAMOPHONE_CHARGE);
    let pops = 0;
    port.onFull = () => pops++;
    port.set(at, true);
    expect(port.tapAt({ x: 900, y: 600 })).toBe(false);
    expect(port.tapAt({ x: 410, y: 130 })).toBe(true);
    port.update(16);
    expect(pops).toBe(1);
  });
});

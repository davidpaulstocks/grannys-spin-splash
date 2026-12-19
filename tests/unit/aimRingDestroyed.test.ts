import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', () => ({
  AIM_BONUS_RING_STROKE: 6,
  AIM_RING_PADDING: 8,
  AIM_RING_POP_FROM: 1.4,
  AIM_RING_POP_MS: 120,
  AIM_RING_STROKE: 4,
}));

import { AimRing } from '../../src/scenes/game/AimRing';

/** A ring that throws the way a destroyed Phaser Arc does (its geometry is gone). */
function destroyedRingScene(): { scene: never; setRadius: ReturnType<typeof vi.fn> } {
  const setRadius = vi.fn(() => {
    throw new TypeError("Cannot set properties of null (setting 'radius')");
  });
  const ring = {
    active: false,
    setStrokeStyle: () => ring,
    setVisible: () => ring,
    setScale: () => ring,
    setPosition: () => ring,
    setRadius,
  };
  const scene = {
    add: { circle: () => ({ setStrokeStyle: () => ({ setVisible: () => ring }) }) },
    tweens: { killTweensOf: () => undefined, add: () => undefined },
  };
  return { scene: scene as never, setRadius };
}

describe('the aim ring on a scene that restarted under a running frame', () => {
  it('does nothing (and never touches the destroyed geometry) when its ring is gone', () => {
    const { scene, setRadius } = destroyedRingScene();
    const ring = new AimRing(scene);
    const spinner = { id: 1, x: 10, y: 20, scaleX: 1, def: { r: 30 } };
    expect(() => ring.show(spinner as never)).not.toThrow();
    expect(() => ring.show(null)).not.toThrow();
    expect(setRadius).not.toHaveBeenCalled();
  });
});

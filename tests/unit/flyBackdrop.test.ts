/** The colours round the painted map are read one panel at a time, so a slow phone does not stand still at the wheel's landing. */
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/scenes/carnival/wheel/upliftArt', () => ({ bakeWhite: () => 'white' }));

import { FlyBackdrop } from '../../src/scenes/carnival/wheel/flyBackdrop';
import { mapGeo } from '../../src/scenes/carnival/wheel/flyRules';

function made() {
  const drawImage = vi.fn();
  const image = (): object => {
    const o: Record<string, () => object> = {};
    for (const k of ['setDisplaySize', 'setTint']) o[k] = () => o;
    return o;
  };
  const scene = {
    textures: {
      createCanvas: () => ({ context: { fillRect: vi.fn(), drawImage }, refresh: vi.fn() }),
      get: () => ({ getSourceImage: () => ({}) }),
    },
    add: { image },
  };
  const back = new FlyBackdrop(scene as never, { add: vi.fn() } as never, mapGeo(false));
  return { back, drawImage };
}

describe('the colours round the map', () => {
  it('reads nothing when a panel arrives, then one panel a turn until all are in', () => {
    const { back, drawImage } = made();
    for (let i = 0; i < 5; i++) back.take(i);
    expect(drawImage).not.toHaveBeenCalled();
    const at: number[] = [];
    for (let ms = 0; ms <= 600; ms += 16) {
      const before = drawImage.mock.calls.length;
      back.step(ms);
      const read = drawImage.mock.calls.length - before;
      expect(read).toBeLessThanOrEqual(1);
      if (read) at.push(ms);
    }
    expect(at).toHaveLength(5);
    // All in before a later win's fuse (600 ms) has burnt.
    expect(at.at(-1)).toBeLessThan(400);
  });
});

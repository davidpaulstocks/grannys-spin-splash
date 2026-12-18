import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));
vi.mock('../../src/config', () => ({ RENDER_SCALE: 1 }));

import { addBaked, bakeGraphicsRect, textureIsLive } from '../../src/utils/bake';
import { redrawDryMask } from '../../src/scenes/show/BlotPool';

/** A scene whose texture manager holds textures whose frames may have been destroyed. */
function fakeScene(initial: Record<string, { data: unknown }>) {
  let frames = initial;
  const textures = {
    exists: (k: string) => k in frames,
    getFrame: (k: string) => frames[k],
    remove: vi.fn((k: string) => {
      frames = Object.fromEntries(Object.entries(frames).filter(([name]) => name !== k));
    }),
  };
  const g = {
    translateCanvas: vi.fn(),
    scaleCanvas: vi.fn(),
    generateTexture: vi.fn((k: string) => {
      frames[k] = { data: {} };
    }),
    destroy: vi.fn(),
  };
  const image = { setScale: vi.fn().mockReturnThis() };
  return {
    textures,
    make: { graphics: () => g },
    add: { image: vi.fn(() => image) },
    g,
  };
}

describe('baked textures that another scene destroyed', () => {
  it('knows a destroyed frame (data null) is not live', () => {
    const scene = fakeScene({ a: { data: {} }, dead: { data: null } });
    expect(textureIsLive(scene as never, 'a')).toBe(true);
    expect(textureIsLive(scene as never, 'dead')).toBe(false);
    expect(textureIsLive(scene as never, 'missing')).toBe(false);
  });

  it('rebuilds a dead texture instead of trusting it', () => {
    const scene = fakeScene({ dead: { data: null } });
    bakeGraphicsRect(scene as never, 'dead', 4, 4, () => undefined);
    expect(scene.g.generateTexture).toHaveBeenCalledTimes(1);
    expect(textureIsLive(scene as never, 'dead')).toBe(true);
  });

  it('does not rebake a live texture', () => {
    const scene = fakeScene({ ok: { data: {} } });
    bakeGraphicsRect(scene as never, 'ok', 4, 4, () => undefined);
    expect(scene.g.generateTexture).not.toHaveBeenCalled();
  });

  it('drops a dead texture before making a picture of it, so nothing throws', () => {
    const scene = fakeScene({ dead: { data: null } });
    expect(() => addBaked(scene as never, 'dead')).not.toThrow();
    expect(scene.textures.remove).toHaveBeenCalledWith('dead');
  });

  it('leaves the dry mask alone when its picture has been destroyed', () => {
    const scene = fakeScene({ dry: { data: null } });
    const mask = {
      scene,
      clear: vi.fn(),
      drawFrame: vi.fn(() => {
        throw new TypeError("null is not an object (evaluating 'this.data.drawImage')");
      }),
      erase: vi.fn(),
    };
    expect(() => redrawDryMask(mask as never, 'dry', [])).not.toThrow();
    expect(mask.drawFrame).not.toHaveBeenCalled();
  });
});

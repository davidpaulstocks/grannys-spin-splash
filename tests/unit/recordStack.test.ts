import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import { layerChanged, stackNow } from '../../src/r3d/recordStack';
import { R3dLayer } from '../../src/r3d/R3dLayer';

const canvas = (): HTMLCanvasElement => document.body.appendChild(document.createElement('canvas'));

describe('the canvases Poki films', () => {
  const told = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    told.mockClear();
    (window as { PokiSDK?: unknown }).PokiSDK = { playtestSetCanvas: told };
  });
  afterEach(() => {
    vi.useRealTimers();
    delete (window as { PokiSDK?: unknown }).PokiSDK;
    document.body.innerHTML = '';
  });

  it('names a new world\'s stage once it is seen, under the game and the launcher', () => {
    const [game, first, over] = [canvas(), canvas(), canvas()];
    layerChanged(first, -1, game);
    layerChanged(over, 1, game);
    vi.runAllTimers();
    expect(told).toHaveBeenLastCalledWith([first, game, over]);

    // The next world: the old stage goes, the new one is up but hidden until it is drawn.
    first.remove();
    layerChanged(first, -1, game);
    const second = canvas();
    second.style.visibility = 'hidden';
    layerChanged(second, -1, game);
    vi.runAllTimers();
    expect(told).toHaveBeenLastCalledWith([game, over]);
    second.style.visibility = 'visible';
    layerChanged(second, -1, game);
    vi.runAllTimers();
    expect(told).toHaveBeenLastCalledWith([second, game, over]);
  });

  it('says nothing twice, and leaves out a launcher that is not shown', () => {
    const [game, stage, over] = [canvas(), canvas(), canvas()];
    over.style.display = 'none';
    layerChanged(stage, -1, game);
    layerChanged(over, 1, game);
    vi.runAllTimers();
    layerChanged(stage, -1, game);
    vi.runAllTimers();
    expect(told).toHaveBeenCalledTimes(1);
    expect(stackNow(game)).toEqual([stage, game]);
  });

  it('does not mind a missing SDK', () => {
    delete (window as { PokiSDK?: unknown }).PokiSDK;
    layerChanged(canvas(), -1, canvas());
    expect(() => vi.runAllTimers()).not.toThrow();
  });
});

describe('the 3D launcher\'s layer', () => {
  it('can be asked whether it is shown (without it the launcher was never drawn: 31c)', () => {
    const own = Object.getOwnPropertyDescriptor(R3dLayer.prototype, 'shown');
    expect(own?.set).toBeTypeOf('function');
    expect(own?.get).toBeTypeOf('function');
  });
});

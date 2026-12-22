import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';

import { SCENE_INIT, quietIdleScenes } from '../../src/utils/idleSceneInput';

describe('scenes never started stop answering the pointer', () => {
  it('turns input off only for scenes in INIT', () => {
    const mk = (status: number) => ({ sys: { settings: { status } }, input: { enabled: true } });
    const idle = mk(SCENE_INIT);
    const running = mk(5);
    const shut = mk(8);
    const game = { scene: { getScenes: () => [idle, running, shut] } } as unknown as Phaser.Game;
    quietIdleScenes(game);
    expect(idle.input.enabled).toBe(false);
    expect(running.input.enabled).toBe(true);
    expect(shut.input.enabled).toBe(true);
  });
});

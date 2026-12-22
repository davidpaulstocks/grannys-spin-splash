/** What is on the carnival's display list, counted for the performance read-out (`carnivalPerf.ts`). */

import Phaser from 'phaser';

export interface Counts {
  objects: number;
  visible: number;
  graphics: number;
  /** Drawing commands in visible Graphics objects: each is re-traced every frame. */
  graphicsCommands: number;
  texts: number;
  tweens: number;
  textures: number;
}

export const EMPTY_COUNTS: Counts = {
  objects: 0,
  visible: 0,
  graphics: 0,
  graphicsCommands: 0,
  texts: 0,
  tweens: 0,
  textures: 0,
};

/** Walks the scene's display list (containers included). */
export function countDisplay(scene: Phaser.Scene): Counts {
  const c: Counts = {
    objects: 0,
    visible: 0,
    graphics: 0,
    graphicsCommands: 0,
    texts: 0,
    tweens: scene.tweens.getTweens().length,
    textures: Object.keys(scene.textures.list).length,
  };
  const walk = (list: Phaser.GameObjects.GameObject[]): void => {
    for (const o of list) {
      c.objects++;
      const v = o as unknown as { visible?: boolean; alpha?: number; commandBuffer?: unknown[] };
      if (v.visible) c.visible++;
      if (o.type === 'Text') c.texts++;
      if (o.type === 'Graphics') {
        c.graphics++;
        if (v.visible && (v.alpha ?? 1) > 0) c.graphicsCommands += v.commandBuffer?.length ?? 0;
      }
      if (o instanceof Phaser.GameObjects.Container) walk(o.list);
    }
  };
  walk(scene.children.list);
  return c;
}

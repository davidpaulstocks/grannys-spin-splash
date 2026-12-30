/** Draws every live gang member's brow and neckerchief over it: pooled baked pictures, two per member, nothing traced. */

import type Phaser from 'phaser';

import { isModelled } from '../../../r3d/rigged/aimSeam';
import { BAKED_SCALE } from '../../../utils/bake';
import type { CarnivalTarget } from '../CarnivalTarget';
import { MARK_DEPTH, MARKS_MAX } from './gang.data';
import { bakeGangArt } from './gangArt';
import { gangArtKeys } from './gangArtKeys';
import { behindCover, browSquash } from '../cast2/browRules';
import { markIdOf } from '../cast2/markAlias';
import { marksFor } from './marksRules';
import { minionsNow, popScale } from '../minions/minionRules';

interface Pair {
  readonly brow: Phaser.GameObjects.Image;
  readonly scarf: Phaser.GameObjects.Image;
}

export class GangMarks {
  private readonly _pairs: Pair[];

  constructor(scene: Phaser.Scene, placeId = 'garden') {
    bakeGangArt(scene, placeId);
    const keys = gangArtKeys(placeId);
    const img = (key: string, d: number) =>
      scene.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._pairs = Array.from({ length: MARKS_MAX }, () => ({
      scarf: img(keys.scarf, MARK_DEPTH),
      brow: img(keys.brow, MARK_DEPTH + 0.1),
    }));
  }

  /** Marks the members among `list` that stand in play now; the rest of the pool is hidden. */
  update(list: readonly CarnivalTarget[]): void {
    let n = 0;
    for (const t of list) {
      if (minionsNow()) {
        // Painted creatures wear nothing stuck on; they only pop in.
        const pop = popScale(t.m.age);
        if (pop !== 1 && t.alive && t.state === 'live' && markIdOf(t.def.id) && !isModelled(t))
          t.image.setScale(t.image.scaleX * pop, t.image.scaleY * pop);
        continue;
      }
      if (!t.alive || !t.solid || !markIdOf(t.def.id) || behindCover(t.image.depth)) continue;
      if (isModelled(t)) continue;
      const pair = this._pairs[n];
      if (!pair) break;
      n++;
      const im = t.image;
      const size = Math.max(im.displayWidth, im.displayHeight);
      const p = marksFor(markIdOf(t.def.id) ?? t.def.id, im.x, im.y, size);
      // Shows only when its body does (a faded body wears nothing); the brow follows a struck one's wobble.
      const a = Math.min(1, im.alpha);
      const k = BAKED_SCALE;
      pair.brow
        .setVisible(true)
        .setPosition(p.brow.x, p.brow.y)
        .setScale(k * p.brow.scale, k * p.brow.scale * browSquash(t))
        .setRotation(im.rotation)
        .setAlpha(a);
      pair.scarf
        .setVisible(true)
        .setPosition(p.scarf.x, p.scarf.y)
        .setScale(k * p.scarf.scale)
        .setRotation(im.rotation)
        .setAlpha(a);
    }
    for (let i = n; i < this._pairs.length; i++) {
      const p = this._pairs[i];
      if (p?.brow.visible) p.brow.setVisible(false);
      if (p?.scarf.visible) p.scarf.setVisible(false);
    }
  }

  destroy(): void {
    for (const p of this._pairs) {
      p.brow.destroy();
      p.scarf.destroy();
    }
  }
}

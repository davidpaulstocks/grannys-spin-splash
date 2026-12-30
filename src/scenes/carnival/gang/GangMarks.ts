/** Draws every live gang member's brow and neckerchief over it: pooled baked pictures, two per member, nothing traced. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { CarnivalTarget } from '../CarnivalTarget';
import { MARK_DEPTH, MARKS_MAX } from './gang.data';
import { GANG_ART, bakeGangArt } from './gangArt';
import { GANG_IDS } from './gangDefs';
import { placeOfMember, scarfKeyOf } from '../worlds/gangSets';
import { marksFor } from './marksRules';

interface Pair {
  readonly brow: Phaser.GameObjects.Image;
  readonly scarf: Phaser.GameObjects.Image;
}

export class GangMarks {
  private readonly _pairs: Pair[];

  constructor(scene: Phaser.Scene) {
    bakeGangArt(scene);
    const img = (key: string, d: number) =>
      scene.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._pairs = Array.from({ length: MARKS_MAX }, () => ({
      scarf: img(GANG_ART.scarf, MARK_DEPTH),
      brow: img(GANG_ART.brow, MARK_DEPTH + 0.1),
    }));
  }

  /** Marks the members among `list` that stand in play now; the rest of the pool is hidden. */
  update(list: readonly CarnivalTarget[]): void {
    let n = 0;
    for (const t of list) {
      if (!t.alive || !t.solid || !GANG_IDS.includes(t.def.id)) continue;
      const pair = this._pairs[n];
      if (!pair) break;
      n++;
      const im = t.image;
      const size = Math.max(im.displayWidth, im.displayHeight);
      const p = marksFor(t.def.id, im.x, im.y, size);
      // Shows only when its body does (a faded body wears nothing); the brow follows a struck one's wobble.
      const a = Math.min(1, im.alpha);
      const k = BAKED_SCALE;
      pair.brow
        .setVisible(true)
        .setPosition(p.brow.x, p.brow.y)
        .setScale(k * p.brow.scale)
        .setRotation(im.rotation)
        .setAlpha(a);
      const sk = scarfKeyOf(placeOfMember(t.def.id));
      if (pair.scarf.texture.key !== sk) pair.scarf.setTexture(sk);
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

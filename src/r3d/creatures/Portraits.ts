/**
 * Creatures drawn above the field (the singer in the corner cage, the band's shelf, a golden creature
 * swooping over everything) wear pictures baked from their models: a short turn there and back, baked
 * once, a little at a time. The game goes on drawing them where it always did, so what is over and under
 * them never changes.
 */

import type Phaser from 'phaser';
import type { WebGLRenderer } from 'three';

import { CREATURES, type CreatureId, type CreatureKind } from './cast.data';
import { CAST_IN_GOLD, CreatureBatch } from './CreatureBatch';
import type { CreatureShape } from './creatureShape';
import { CREATURE_INK_PX, PORTRAIT as P } from './creatures.data';
import type { Body } from './pictures';
import { Press } from './portraits/Press';
import type { Wear } from './portraits/Worn';

const ROWS = P.frames / P.columns;
const [W, H] = [P.columns * P.cellPx, ROWS * P.cellPx];

export const portraitKey = (b: Body): string => `r3d_${b.id}_${b.face}${b.gold ? '_gold' : ''}`;

const SMALL = '_s';

/** What a picture wears to show turn `turn` of the portrait `key`. */
export const turnOf = (key: string, turn: number): Wear => ({
  key,
  small: key + SMALL,
  frame: `t${turn}`,
  cell: P.cellPx,
  room: P.room,
});

export class Portraits {
  private readonly _press: Press;
  private readonly _made = new Set<string>();
  private _busy = false;
  private _wait: number = P.every;

  constructor(
    private readonly _game: Phaser.Scene,
    gl: WebGLRenderer,
    private readonly _shape: (id: CreatureId) => CreatureShape | undefined,
  ) {
    this._press = new Press(_game, gl, P.columns, ROWS, P.cellPx, P.rowsAFrame);
  }

  /** The baked picture's key when there is one; otherwise asks for it. */
  keyFor(b: Body): string | null {
    const key = portraitKey(b);
    if (this._game.textures.exists(key)) return key;
    const shape = this._shape(b.id);
    if (!shape || this._busy || this._wait > 0 || this._made.has(key)) return null;
    if (this._made.size >= P.most) return null;
    this._made.add(key);
    this._busy = true;
    this._bake(b, key, shape)
      .catch((err: unknown) => console.warn('[creatures3d] no portrait', key, err))
      .finally(() => {
        this._busy = false;
        this._wait = P.every;
      });
    return null;
  }

  step(): void {
    if (this._wait > 0) this._wait--;
  }

  private async _bake(b: Body, key: string, shape: CreatureShape): Promise<void> {
    const kind: CreatureKind = CREATURES[b.id];
    const batch = new CreatureBatch(kind, shape, this._press.scene, true);
    batch.begin(
      { width: P.columns * P.inkAt * P.room, height: ROWS * P.inkAt * P.room },
      CREATURE_INK_PX.near,
    );
    const raise = kind.poses?.[b.face]?.raise ?? 0;
    for (let i = 0; i < P.frames; i++) {
      const k = (i / (P.frames - 1)) * 2 - 1;
      const size = 1 / P.room;
      batch.add({
        at: { x: (i % P.columns) + 0.5, y: ROWS - Math.floor(i / P.columns) - 0.5, z: 0 },
        wide: size,
        tall: size,
        deep: size,
        yaw: k * P.yaw,
        pitch: 0.05,
        roll: 0,
        swing: raise + Math.sin(k * Math.PI),
        face: b.face,
        solid: 1,
        tint: b.gold ? CAST_IN_GOLD : [1, 1, 1],
      });
    }
    batch.end();
    const made = await this._press.print(key, () => batch.destroy());
    if (!made) return;
    this._cut(made.tex, P.cellPx);
    // Half as large for where it is shown small: a picture shrunk by the screen itself glitters.
    const small = this._game.textures.createCanvas(key + SMALL, W / 2, H / 2);
    if (!small) return;
    const sc = small.getContext();
    sc.imageSmoothingQuality = 'high';
    sc.drawImage(made.tex.getSourceImage() as HTMLCanvasElement, 0, 0, W / 2, H / 2);
    this._cut(small, P.cellPx / 2);
  }

  private _cut(tex: Phaser.Textures.CanvasTexture, s: number): void {
    tex.refresh();
    for (let i = 0; i < P.frames; i++)
      tex.add(`t${i}`, 0, (i % P.columns) * s, Math.floor(i / P.columns) * s, s, s);
  }

  destroy(): void {
    this._press.destroy();
  }
}

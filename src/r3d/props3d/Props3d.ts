/**
 * The cage, its padlock and the chest of a 3D stage: their models are fetched once, printed a sheet at a
 * time behind the play, and shown in place of the paintings (`swapPicture`) and of each turn (`propSeam`).
 * The prints are kept for the whole game; with the stage gone the paintings are back.
 */

import type Phaser from 'phaser';
import type { WebGLRenderer } from 'three';

import { feelTier } from '../../systems/feelTier';
import { setDebugHook } from '../../utils/debugHook';
import type { Press } from '../creatures/portraits/Press';
import { unify3dOn } from '../creatures/unify3d';
import { loadProp } from './loadProp';
import { pieceFrom, PIECE_KEYS } from './lockPieces';
import { printSheet } from './printSheet';
import { sheetKey, sheetsFor, swapsOf } from './propRules';
import { PRINT, type Sheet } from './props.data';
import { setPropsUp } from './propSeam';
import { paintingOf, swapBack, swapIn } from './swapPicture';

/** What each replaced painting shows instead, by key. */
const made = new Map<string, HTMLCanvasElement>();

export class Props3d {
  private readonly _todo: Sheet[] = [];
  private readonly _in = new Set<string>();
  private readonly _on = unify3dOn();
  private _press: Press | null = null;
  private _busy = false;
  private _wait: number = PRINT.every;
  private _over = false;

  constructor(
    private readonly _game: Phaser.Scene,
    private readonly _gl: WebGLRenderer,
  ) {
    if (!this._on) return;
    setPropsUp(true);
    for (const s of sheetsFor(feelTier() === 'full'))
      if (!_game.textures.exists(sheetKey(s.id))) this._todo.push(s);
    // All three are asked for at once: the first print waits for its own only.
    for (const s of this._todo) void loadProp(s.prop);
    setDebugHook('__props3d', { shown: () => [...this._in], left: () => this._todo.length });
    this._swap();
  }

  /** Once a frame: the next print, and any painting that has been loaded since. */
  step(): void {
    if (!this._on || --this._wait > 0) return;
    this._wait = PRINT.every;
    this._swap();
    const sheet = this._busy ? undefined : this._todo.shift();
    if (!sheet) return;
    this._busy = true;
    void this._print(sheet)
      .catch((err: unknown) => console.warn('[props3d] stays painted:', sheet.id, err))
      .finally(() => {
        this._busy = false;
        this._press = null;
      });
  }

  private async _print(sheet: Sheet): Promise<void> {
    const shape = await loadProp(sheet.prop);
    if (!shape || this._over) return;
    const key = sheetKey(sheet.id);
    const tex = await printSheet(this._game, this._gl, sheet, shape, key, (p) => (this._press = p));
    if (!tex) return;
    const from = tex.getSourceImage() as HTMLCanvasElement;
    for (const { key: paints, cell } of swapsOf(sheet)) {
      const c = document.createElement('canvas');
      [c.width, c.height] = [sheet.w, sheet.h];
      c.getContext('2d')?.drawImage(from, -cell * sheet.w, 0);
      made.set(paints, c);
    }
  }

  private _swap(): void {
    for (const [key, c] of made)
      if (!this._in.has(key) && swapIn(this._game, key, c)) this._in.add(key);
    const lock = this._game.textures.exists(sheetKey('padlock'));
    if (!lock || made.has(PIECE_KEYS[0] ?? '')) return;
    // The burst's pieces are loaded late: cut once they are all in.
    const painted = PIECE_KEYS.map((k) => paintingOf(this._game, k));
    if (painted.some((p) => !p)) return;
    const shut = this._game.textures.get(sheetKey('padlock')).getSourceImage() as HTMLCanvasElement;
    PIECE_KEYS.forEach((k, i) => {
      const c = painted[i] ? pieceFrom(i, painted[i], shut, 0) : null;
      if (c) made.set(k, c);
    });
  }

  destroy(): void {
    if (this._over || !this._on) return;
    this._over = true;
    setPropsUp(false);
    this._press?.destroy();
    swapBack(this._game);
  }
}

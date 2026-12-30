/**
 * The one canvas (docs/LEAN3D_2026-12-30.md). A weak phone's browser had to lay three full-screen canvases over
 * each other for every frame, two of them see-through. Here the game's own canvas is made with a WebGL 2 context
 * that three.js can draw into as well: the 3D stage first, the 2D game over it, the launcher last.
 * Light on purpose: no three.js here (`SharedGl.ts` has it, and comes with the 3D's own script).
 */

import Phaser from 'phaser';

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { clearCanvas, dioramaAsked } from '../diorama/dioramaFlag';
import { androidLike, tierNow } from '../quality/tierNow';
import { LEAN3D_ON, LEAN3D_PARAM, LEAN_CONTEXT } from './lean.data';
import { setLean } from './leanNow';
import { leanFor } from './leanRules';

let gl: WebGL2RenderingContext | null = null;
let game: Phaser.Game | null = null;

const asked = (): string | null =>
  TEST_LINKS_ENABLED ? new URLSearchParams(pageSearch()).get(LEAN3D_PARAM) : null;

/** What the game is made with: the shared canvas on a lean device, else what it always was. */
export function canvasConfig(): Phaser.Types.Core.GameConfig {
  if (!LEAN3D_ON || asked() === '0') return clearCanvas();
  // Nobody uses Phaser's own effects: their full-screen targets are not made for anyone.
  const noFx = { disablePreFX: true, disablePostFX: true };
  if (!leanFor(LEAN3D_ON, asked(), dioramaAsked(), androidLike(), tierNow()))
    return { ...clearCanvas(), ...noFx };
  const canvas = document.createElement('canvas');
  gl = canvas.getContext('webgl2', LEAN_CONTEXT) as WebGL2RenderingContext | null;
  if (!gl) return { ...clearCanvas(), ...noFx };
  setLean(true);
  return {
    type: Phaser.WEBGL,
    canvas,
    // Phaser types its own context as the first WebGL; the second does all the first does.
    context: gl as unknown as CanvasRenderingContext2D,
    ...noFx,
  };
}

/** The game is up: the 3D may now ask for its share. */
export function shareWith(g: Phaser.Game): void {
  game = g;
}

/** What the 3D draws into on a lean device; null where it has canvases of its own. */
export function oneCanvas(): {
  readonly gl: WebGL2RenderingContext;
  readonly game: Phaser.Game;
} | null {
  return gl && game ? { gl, game } : null;
}

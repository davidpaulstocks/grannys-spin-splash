/** On a clear canvas an added glow must add and nothing more: Phaser's own sum also wipes out what is half clear under it. */

import Phaser from 'phaser';

export function stageGlows(game: Phaser.Game, clear: boolean): void {
  const r = game.renderer;
  if (!(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
  const { ONE, ZERO, DST_ALPHA } = r.gl;
  // Phaser types the pair of factors as a function; it is a list.
  const sum = (clear ? [ONE, ONE, ZERO, ONE] : [ONE, DST_ALPHA]) as unknown as () => void;
  r.updateBlendMode(Phaser.BlendModes.ADD, sum, r.gl.FUNC_ADD as unknown as () => void);
}

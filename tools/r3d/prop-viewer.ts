/** The page behind prop-viewer.html: every sheet of `src/r3d/props3d/` printed by the game's own press, over the paintings they stand in for. A workbench, never shipped. */

import type Phaser from 'phaser';
import { WebGLRenderer } from 'three';

import { loadProp } from '../../src/r3d/props3d/loadProp';
import { printSheet } from '../../src/r3d/props3d/printSheet';
import { SHEETS } from '../../src/r3d/props3d/props.data';

const ART: Readonly<Record<string, string>> = {
  cage_front: 'sprites/ui/cage_front.webp',
  cage_back: 'sprites/ui/cage_back.webp',
  padlock: 'sprites/ui/padlock2/gold.webp',
  chest: 'sprites/ui/purse/chest_1.webp',
  chest_open: 'sprites/ui/purse/chest_3.webp',
};
const gl = new WebGLRenderer({ alpha: true });
const only = new URLSearchParams(location.search).get('only')?.split(',');
/** As much of a scene as the press asks for. */
const game = {
  textures: {
    createCanvas(_: string, w: number, h: number) {
      const c = document.createElement('canvas');
      [c.width, c.height] = [w, h];
      document.body.lastElementChild?.append(c);
      return { getContext: () => c.getContext('2d'), refresh: () => undefined, add: () => undefined };
    },
  },
} as unknown as Phaser.Scene;
for (const s of SHEETS) {
  if (only && !only.includes(s.id)) continue;
  const row = document.createElement('div');
  row.style.whiteSpace = 'nowrap';
  const art = new Image();
  art.src = ART[s.id] ?? '';
  row.append(art);
  document.body.append(row);
  const shape = await loadProp(s.prop);
  if (shape) await printSheet(game, gl, s, shape, s.id, () => undefined);
}
document.body.dataset.ready = '1';

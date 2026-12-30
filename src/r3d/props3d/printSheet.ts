/** Prints one sheet of a prop's pictures, a few rows a frame. */

import type Phaser from 'phaser';
import { BufferGeometry, type WebGLRenderer } from 'three';

import { CreatureBatch } from '../creatures/CreatureBatch';
import { Press } from '../creatures/portraits/Press';
import type { PropShape } from './loadProp';
import { PRINT, PROP_KINDS, type Sheet } from './props.data';

/** One part of a prop by itself: the same points, fewer faces. */
function only(shape: PropShape, part: string): PropShape {
  const own = shape.pieces.filter((p) => p.name === part);
  const cut = (g: BufferGeometry): BufferGeometry => {
    const out = new BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, a);
    const kept = Array.from(g.getIndex()?.array ?? []).filter((v) =>
      own.some((p) => v >= p.first && v < p.first + p.count),
    );
    return out.setIndex(kept);
  };
  return { ...shape, body: cut(shape.body), ink: cut(shape.ink) };
}

/** The game's picture `key` with a frame for each cell of `sheet`; null when it was put away meanwhile (`over`). */
export async function printSheet(
  game: Phaser.Scene,
  gl: WebGLRenderer,
  sheet: Sheet,
  shape: PropShape,
  key: string,
  onPress: (p: Press) => void,
): Promise<Phaser.Textures.CanvasTexture | null> {
  const { w, h, unit, cells, pitch, at } = sheet;
  const wide = w * cells.length;
  const s = PRINT.scale;
  const press = new Press(game, gl, wide / s, h / s, s, PRINT.rowsAFrame, wide, h);
  onPress(press);
  const shown = sheet.part ? only(shape, sheet.part) : shape;
  const batch = new CreatureBatch(PROP_KINDS[sheet.prop], shown, press.scene, true);
  try {
    batch.begin({ width: wide, height: h }, PRINT.inkPx);
    const size = unit / s;
    cells.forEach((c, i) =>
      batch.add({
        at: { x: (w * (i + 0.5) + at[0]) / s, y: (h * 0.5 - at[1] - (c.down ?? 0)) / s, z: 0 },
        wide: size * (c.size ?? 1),
        tall: size * (c.size ?? 1),
        deep: size * (c.size ?? 1),
        yaw: c.yaw,
        pitch,
        roll: 0,
        swing: c.swing ?? 0,
        face: c.face ?? 'ok',
        solid: 1,
        tint: c.tint ?? [1, 1, 1],
      }),
    );
    batch.end();
    const made = await press.print(key, () => batch.destroy());
    if (!made) return null;
    made.tex.refresh();
    cells.forEach((c, i) => made.tex.add(c.name, 0, i * w, 0, w, h));
    return made.tex;
  } finally {
    press.destroy();
  }
}

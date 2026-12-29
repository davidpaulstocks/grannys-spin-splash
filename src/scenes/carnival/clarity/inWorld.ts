/** Pictures that stand in the garden rather than on the glass: with the modelled creatures on, the stage lays them under everyone (`Creatures3d`), so nobody ever walks behind a sign on the fence. Elsewhere their own depth in the scene does it. */

import type Phaser from 'phaser';

type Img = Phaser.GameObjects.Image;

const all = new Set<Img>();

export function putInWorld(...imgs: Img[]): void {
  for (const i of imgs) all.add(i);
}
export function takeFromWorld(...imgs: Img[]): void {
  for (const i of imgs) all.delete(i);
}

/** Those to be drawn now, in the order they were put there. */
export function* worldPictures(): Generator<Img> {
  for (const i of all) if (i.active && i.visible && i.alpha > 0) yield i;
}

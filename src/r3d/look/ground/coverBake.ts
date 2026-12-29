/** The bush and the tree that creatures hide behind, painted leaf by leaf at load in place of the picture (same boxes, same round of leaves that hides): lit at the upper left, a warm rim, dark in the folds, ragged against the sky. */

import { COVER_BOXES } from '../../diorama/propsAtlas.data';
import { dice } from '../../diorama/stageMotion';
import { SEED } from './ground.data';
import { makeCanvas } from './lookAtlas';
import { GREENS, between, css, leaf, pick, soft, type Ctx, type Dice } from './paintKit';
import { paintTrunk } from './paintPlants';

const SIZE = [1024, 509] as const;

/** Leaves poured into an ellipse, upper ones first so lower ones overlap them; outward-pointing, brighter toward the sun. */
function pour(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  r: Dice,
  flatFoot: boolean,
): void {
  const pts: { x: number; y: number; a: number; d: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = flatFoot ? -r() * Math.PI : r() * Math.PI * 2;
    const d = Math.sqrt(r());
    pts.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, a, d });
  }
  pts.sort((p, q) => p.y - q.y);
  for (const p of pts) {
    const sun = (-Math.cos(p.a) - Math.sin(p.a)) * 0.5;
    const lit = 0.78 + 0.26 * p.d + 0.16 * sun * p.d;
    const base = pick(r, GREENS);
    leaf(ctx, p.x, p.y, p.a + (r() - 0.5) * 1.1, between(r, 24, 40), between(r, 9, 14), base, lit);
  }
}

/** The cover sheet as a canvas. */
export function paintCover(): HTMLCanvasElement | null {
  const c = makeCanvas(SIZE[0], SIZE[1]);
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return null;
  const r = dice(SEED + 31);
  const [bx, by, bw, bh] = COVER_BOXES.bush;
  // The bush: a low round mound on a shadowed foot.
  soft(ctx, bx + bw / 2, by + bh * 0.86, bw * 0.46, bh * 0.1, [0.08, 0.16, 0.14], 0.5);
  pour(ctx, bx + bw / 2, by + bh * 0.88, bw / 2 - 30, bh * 0.88 - 34, 620, r, true);
  const [tx, ty, tw, th] = COVER_BOXES.tree;
  // The tree: a bark trunk with limbs, then a crown that is not a solid ball.
  ctx.save();
  ctx.translate(tx + tw * 0.5 - 62, ty + th * 0.4);
  ctx.scale(1.3, (th * 0.6) / 256);
  paintTrunk(ctx, 96, 256, r);
  ctx.restore();
  pour(ctx, tx + tw * 0.5, ty + th * 0.3 + 2, tw / 2 - 32, th * 0.3 - 34, 560, r, false);
  for (const [x, y, s] of [
    [0.1, 0.34, 0.5],
    [0.9, 0.36, 0.5],
    [0.2, 0.1, 0.4],
  ] as const)
    pour(ctx, tx + tw * x, ty + th * y, tw * 0.1 * s * 2, th * 0.06 * s * 2, 30, r, false);
  ctx.fillStyle = css([0, 0, 0], 0);
  return c;
}

let sheet: HTMLCanvasElement | null | undefined;
const done = new WeakSet<object>();

/** Puts the painted-leaf sheet in place of the picture under `key`, once for this texture manager. */
export function swapCoverTexture(
  tm: {
    exists(k: string): boolean;
    remove(k: string): unknown;
    addCanvas(k: string, c: HTMLCanvasElement): unknown;
  },
  key: string,
): void {
  if (done.has(tm) && tm.exists(key)) return;
  sheet ??= paintCover();
  if (!sheet) return;
  if (tm.exists(key)) tm.remove(key);
  tm.addCanvas(key, sheet);
  done.add(tm);
}

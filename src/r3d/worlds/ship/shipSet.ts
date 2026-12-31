/** The Pirate Ship's still stage, farthest first: the evening sky, the planked deck narrowing to its bow, the rail round it, the masts and rigging, the guns and stores, every shadow. The sea is drawn between the sky and the deck, and what hangs over all of it, by `shipLife.ts`. */

import type { BufferGeometry } from 'three';

import { AIR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, blob, hazeAt } from '../../diorama/stageBuilder';
import { sky } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import { shapeOf, uvOf, type Four } from './Cards';
import { bakeDeck, bakeSky, SKY_PX, sheetOf } from './shipBake';
import { BOXES, DECK, MASTS, NEST, RAIL, SHROUDS, THINGS_TALL, THINGS_WIDE, type MastRow, type Placed, type ShipProp } from './ship.data';
import { deckHalf, pick, railAt, railH, tallAt, xAt } from './shipKit';

/** Just under nought: the shader leaves what carries it standing still. */
const STILL = -0.0001;
type Rgb = readonly number[];
const WHITE: Rgb = [1, 1, 1];

/** A picture of the sheet on any four corners (upper left, upper right, lower right, lower left). */
function card(b: Builder, s: Stage, id: ShipProp, q: Four, o: { rgb?: Rgb; low?: Rgb; cut?: readonly [number, number]; flip?: boolean } = {}): void {
  const [l, t, r, d] = uvOf(id);
  const [c0, c1] = o.cut ?? [0, 1];
  const at = (k: number): number => l + (r - l) * (o.flip ? 1 - k : k);
  const top = o.rgb ?? WHITE;
  const ids = q.map((p, i) => b.point(p, at(i === 0 || i === 3 ? c0 : c1), i < 2 ? t : d, i < 2 ? top : (o.low ?? top), 1, KIND.prop, hazeAt(s, p[2] / s.d) * 0.5, STILL));
  b.quad(ids[0] ?? 0, ids[1] ?? 0, ids[2] ?? 0, ids[3] ?? 0);
}

/** An unseen scrap that stands behind the deck: it tells `StageSplit` where the sea goes (before the deck, after the sky). */
function mark(b: Builder, s: Stage): void {
  const p = (x: number, y: number): number => b.point([x, s.floorY + s.d * 0.3 + y, -2.17 * s.d], 0, 0, WHITE, 0, KIND.plain, 0, STILL);
  b.quad(p(-1, 1), p(1, 1), p(1, -1), p(-1, -1));
}

/** The planks, as far each way as the rail stands. */
function deck(b: Builder, s: Stage): void {
  const line = pick(s, RAIL);
  const [, bow = -2] = line[line.length - 1] ?? [];
  const ids: number[][] = [];
  for (let r = 0; r <= DECK.rows; r++) {
    const z = bow + (DECK.near - bow) * (r / DECK.rows) ** 1.25;
    const half = deckHalf(s, z);
    const near = Math.max(0, z / DECK.near);
    ids.push(
      [...Array(DECK.cols + 1).keys()].map((c) => {
        const u = (c / DECK.cols) * 2 - 1;
        const x = u * half;
        // Lit in the middle, darker beside the rails and toward the eye's feet.
        const lit = 1.08 - 0.28 * near - 0.2 * Math.min(1, (x / (s.width * 0.62)) ** 2 * 0.4);
        return b.point([x, s.floorY, z * s.d], x / DECK.tile + 0.5, (z * s.d) / DECK.tile, [lit * 1.02, lit, lit * 0.97], 1, KIND.grass, hazeAt(s, z) * 0.6);
      }),
    );
  }
  for (let r = 0; r < DECK.rows; r++)
    for (let c = 0; c < DECK.cols; c++) b.quad(ids[r]?.[c] ?? 0, ids[r]?.[c + 1] ?? 0, ids[r + 1]?.[c + 1] ?? 0, ids[r + 1]?.[c] ?? 0);
}

/** The bulwark's inside and the cap along its top, from the bow back to beside the eye. */
function rail(b: Builder, s: Stage): void {
  const n = (pick(s, RAIL).length - 1) * RAIL.cuts;
  const h = railH(s);
  const wide = pick(s, RAIL.cap) * s.height;
  for (let i = n - 1; i >= 0; i--)
    for (const side of [-1, 1]) {
      const a = railAt(s, i / RAIL.cuts, side);
      const c = railAt(s, (i + 1) / RAIL.cuts, side);
      const [l, r] = side < 0 ? [a, c] : [c, a];
      const [zl, zr] = [l.z * s.d, r.z * s.d];
      const y = s.floorY;
      // The picture runs on from piece to piece and meets itself every other one.
      const j = i % 2;
      const cut = side < 0 ? ([j / 2, (j + 1) / 2] as const) : ([(1 - j) / 2, (2 - j) / 2] as const);
      // The left side looks at the sun; the right is in its own shade.
      const lit = side < 0 ? 1.04 : 0.8;
      card(b, s, 'wall', [[l.x, y + h, zl], [r.x, y + h, zr], [r.x, y, zr], [l.x, y, zl]], { cut, rgb: [lit, lit, lit * 1.02], low: [lit * 0.72, lit * 0.68, lit * 0.8] });
      const over = 1 + wide / Math.max(wide * 2, Math.abs(l.x) + Math.abs(r.x));
      card(b, s, 'cap', [[l.x * over, y + h, zl - wide * 0.9], [r.x * over, y + h, zr - wide * 0.9], [r.x * 0.995, y + h * 0.97, zr + 2], [l.x * 0.995, y + h * 0.97, zl + 2]], { cut, rgb: side < 0 ? WHITE : [0.92, 0.9, 0.94] });
    }
}

function mast(b: Builder, s: Stage, m: MastRow): void {
  const x = xAt(s, m.x, m.z);
  const w = tallAt(s, m.w, m.z) / 2;
  const h = tallAt(s, m.h, m.z);
  // In lengths of its picture, so that its bands keep their shape however tall it is.
  const long = (w * 2) / shapeOf('mast');
  const n = Math.max(1, Math.ceil(h / long));
  const z = m.z * s.d;
  for (let i = n - 1; i >= 0; i--) {
    const [y0, y1] = [s.floorY + long * i, s.floorY + long * (i + 1)];
    const thin = (k: number): number => w * (1 - 0.3 * (k / n));
    card(b, s, 'mast', [[x - thin(i + 1), y1, z], [x + thin(i + 1), y1, z], [x + thin(i), y0, z], [x - thin(i), y0, z]]);
  }
}

/** A rope ladder from the rail up to its mast. */
function shroud(b: Builder, s: Stage, p: (typeof SHROUDS.tall)[number] | (typeof SHROUDS.wide)[number]): void {
  const m = pick(s, MASTS)[p.mast];
  const top = s.floorY + tallAt(s, p.up, m.z);
  const x = xAt(s, m.x, m.z);
  const y = s.floorY + railH(s);
  const foot = xAt(s, p.foot, p.z);
  const half = xAt(s, p.half, p.z);
  const w = half * 0.14;
  card(b, s, 'shroud', [[x - w, top, m.z * s.d], [x + w, top, m.z * s.d], [foot + half, y, p.z * s.d], [foot - half, y, p.z * s.d]]);
}

/** One picture lying flat on the planks. */
function flat(b: Builder, s: Stage, p: Placed): void {
  const w = (tallAt(s, p.h, p.z) * shapeOf(p.prop)) / 2;
  // Longer than it is painted: the eye sees the deck at a slant, most of all upright.
  const deep = (w / shapeOf(p.prop)) * (s.tall ? 2.3 : 1.6);
  const x = xAt(s, p.x, p.z);
  const y = s.floorY + 1;
  const z = p.z * s.d;
  card(b, s, p.prop, [[x - w, y, z - deep], [x + w, y, z - deep], [x + w, y, z + deep], [x - w, y, z + deep]]);
}

function stand(b: Builder, s: Stage, p: Placed): void {
  const h = tallAt(s, p.h, p.z);
  const w = (h * shapeOf(p.prop)) / 2;
  const x = xAt(s, p.x, p.z);
  const y = s.floorY;
  const z = p.z * s.d;
  card(b, s, p.prop, [[x - w, y + h, z], [x + w, y + h, z], [x + w, y, z], [x - w, y, z]], p.flip ? { flip: true } : {});
}

/** The still ship. `full` false leaves out the extras. */
export function shipGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  mark(b, s);
  deck(b, s);
  const m = pick(s, MASTS);
  // The bowsprit points on over the sea from the bow.
  const [bx, bz] = [0, -2.02];
  const bh = tallAt(s, s.tall ? 0.075 : 0.13, bz);
  const bw = (bh * shapeOf('bowsprit')) / 2;
  const by = s.floorY + railH(s) * 0.55;
  card(b, s, 'bowsprit', [[bx - bw, by + bh, bz * s.d], [bx + bw, by + bh, bz * s.d], [bx + bw, by, bz * s.d], [bx - bw, by, bz * s.d]]);
  rail(b, s);

  const things = (s.tall ? THINGS_TALL : THINGS_WIDE).filter((p) => full || !p.extra);
  for (const p of things.filter((q) => q.flat)) flat(b, s, p);
  // The sun is low on the right: every shadow lies long and to the left.
  const shade = (x: number, z: number, half: number, deep: number, a: number): void =>
    blob(b, [x - half * 0.55, s.floorY + 1, z * s.d], half * 1.5, deep, a);
  for (const p of things.filter((q) => !q.flat)) {
    const h = tallAt(s, p.h, p.z);
    shade(xAt(s, p.x, p.z), p.z + 0.01, h * shapeOf(p.prop) * 0.46, h * 0.2, AIR.blob * 1.15);
  }
  for (const row of [m.fore, m.nest, m.main]) {
    const w = tallAt(s, row.w, row.z);
    const x = xAt(s, row.x, row.z);
    shade(x, row.z, w * 0.9, w * 0.5, AIR.blob * 1.3);
    blob(b, [x - w * 3.4, s.floorY + 1, (row.z + 0.04) * s.d], w * 3.6, w * 0.7, AIR.blob * 0.8);
  }

  mast(b, s, m.fore);
  mast(b, s, m.nest);
  const at = s.floorY + tallAt(s, m.nest.h, m.nest.z) * NEST.at;
  const nh = tallAt(s, pick(s, NEST.h), m.nest.z);
  const nw = (nh * shapeOf('nest')) / 2;
  const nx = xAt(s, m.nest.x, m.nest.z);
  const nz = m.nest.z * s.d;
  card(b, s, 'nest', [[nx - nw, at + nh, nz], [nx + nw, at + nh, nz], [nx + nw, at, nz], [nx - nw, at, nz]]);
  for (const p of pick(s, SHROUDS)) shroud(b, s, p);
  const main = { z: m.main.z, draw: (): void => mast(b, s, m.main) };
  const up = things.filter((q) => !q.flat).map((p) => ({ z: p.z, draw: (): void => stand(b, s, p) }));
  for (const it of [...up, main].sort((p, q) => p.z - q.z)) it.draw();
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function shipArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeSky(k), grass: bakeDeck(k), props: sheetOf(k), look: null };
}

/** How many pictures the sheet holds (for the test). */
export const PICTURES = Object.keys(BOXES).length;

/** Swaps the painted blob bushes, hedges and tree crowns of the stage for ones built from clustered leaf cards, standing where those stood at the size they were. */

import type { Stage, Stand } from '../../diorama/dioramaRules';
import type { Builder } from '../../diorama/stageBuilder';
import { dice } from '../../diorama/stageMotion';
import { crownTint, tree } from './crowns';
import { SEED, WIND } from './ground.data';
import { crownLight } from './groundRules';
import { card, contact, type LookItem } from './lookDraw';

interface FlatLike extends Stand {
  readonly part: string;
}
interface PropLike extends Stand {
  readonly prop: string;
}

/** What is swapped: its width to its height, and whether it is a tree (a crown on a trunk) or a mound. */
const MOUNDS: Readonly<Record<string, number>> = {
  bush: 1.66,
  shrub: 1.5,
  hedge: 4.6,
  bush_b: 2.28,
  bush_c: 1.87,
};
const TREES: ReadonlySet<string> = new Set(['crown']);
/** The far tree line is left out: the trees behind the fence stand in its place. */
const DROPPED: ReadonlySet<string> = new Set(['fartrees']);

type Dice = () => number;

/** A mound of leaves, flat at its foot and rounded above, `w` wide and `h` high. Upper clumps first, so lower ones overlap them like tiles. */
export function mound(
  b: Builder,
  s: Stage,
  x: number,
  z: number,
  w: number,
  h: number,
  r: Dice,
  full: boolean,
  seed: number,
): void {
  const size = Math.min(h * 0.62, w * 0.22);
  const n = Math.round(((w * h) / (size * size)) * (full ? 2.1 : 1.2));
  const list: { px: number; py: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI;
    const d = Math.sqrt(r());
    list.push({ px: Math.cos(a) * d * w * 0.46, py: Math.sin(a) * d * (h - size * 0.55) });
  }
  list.sort((p, q) => q.py - p.py);
  list.forEach((c, i) => {
    const dx = c.px / (w * 0.46);
    const dy = c.py / h;
    card(
      b,
      s,
      `clump${(i + seed) % 4}`,
      x + c.px,
      s.floorY + c.py - size * 0.12 - size * 0.04 * (1 - dy),
      z + (i % 3 === 0 ? 1 : 0),
      size * (0.85 + r() * 0.4),
      {
        rgb: crownTint(crownLight(dx * 0.8, dy * 1.4 - 0.2), (r() - 0.5) * 0.14),
        root: 0.86,
        tip: 1.05,
        sway: WIND.clump * (0.3 + dy),
        phase: i * 0.9,
        flip: r() > 0.5,
        ang: (r() - 0.5) * 0.6,
      },
    );
  });
}

/** Splits `flats` and `props` into what is kept and the leafy items that stand in for the rest. */
export function swapFoliage<F extends FlatLike, P extends PropLike>(
  s: Stage,
  full: boolean,
  flats: readonly F[],
  props: readonly P[],
): { flats: F[]; props: P[]; items: LookItem[] } {
  const items: LookItem[] = [];
  const pile = (x: number, y: number, z: number, h: number, kind: string, k: number): void => {
    const r = dice(SEED + Math.round(x * 3 + z));
    const wide = MOUNDS[kind];
    const isTree = TREES.has(kind);
    if (wide === undefined && !isTree) return;
    const w = h * (wide ?? 1.1);
    items.push({
      look: true,
      x,
      y,
      z,
      h,
      draw: (b) =>
        isTree ? tree(b, s, x, z, h * 0.66, r, full) : mound(b, s, x, z, w, h, r, full, k),
      shade: (b) => contact(b, s, x, z, w * 0.44, 0.34),
    });
  };
  const keptFlats = flats.filter((f, i) => {
    if (!(f.part in MOUNDS) && !TREES.has(f.part)) return true;
    pile(f.x, f.y, f.z, f.h, f.part, i);
    return false;
  });
  const keptProps = props.filter((p, i) => {
    if (DROPPED.has(p.prop)) return false;
    if (!(p.prop in MOUNDS)) return true;
    pile(p.x, p.y, p.z, p.h, p.prop, i);
    return false;
  });
  return { flats: keptFlats, props: keptProps, items };
}

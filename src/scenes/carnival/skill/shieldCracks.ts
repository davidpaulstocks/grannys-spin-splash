/**
 * The duel's shield as it wears (baked once, no download): whole, one big crack, then a web of cracks with
 * a corner gone, and the pieces it breaks into. The cracks are wide and light-edged so they can be counted
 * on a phone, where the whole shield is about 80 px wide.
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { DUEL_SHIELD } from './duelShieldRules';
import {
  SHIELD_ART,
  SHIELD_HH,
  SHIELD_HW,
  drawShield,
  prepareShieldArt,
  shieldOutline,
  type Bite,
  type Pt,
} from './shieldArt';

/** The shield with 0, 1 and 2 cracks. */
export const SHIELD_WEAR = [SHIELD_ART.key, 'skill-shield-crack1', 'skill-shield-crack2'] as const;
export const shardKey = (i: number): string => `skill-shield-shard${i}`;

const ICE = 0xe4f6ff;
/** Where the corner is missing, and how wide. */
const CORNER = { x: SHIELD_HW * 0.95, y: -SHIELD_HH * 0.88, r: 58 } as const;

type Line = readonly (readonly [number, number])[];
/** The first hit: one crack right across, with a fork. */
const FIRST: readonly Line[] = [
  [
    [-84, -34],
    [-52, -22],
    [-40, 4],
    [-6, 8],
    [10, 34],
    [42, 36],
    [68, 58],
  ],
  [
    [-6, 8],
    [-20, 40],
    [-8, 62],
  ],
];
/** The second: another across it, and splinters. */
const SECOND: readonly Line[] = [
  [
    [44, -50],
    [26, -26],
    [34, -4],
    [10, 34],
    [18, 62],
    [2, 96],
  ],
  [
    [-40, 4],
    [-62, 26],
    [-60, 52],
  ],
  [
    [-14, -92],
    [-24, -58],
    [-52, -22],
  ],
  [
    [34, -4],
    [62, 2],
    [84, -8],
  ],
];

const inCorner = (x: number, y: number, r: number = CORNER.r): boolean =>
  Math.hypot(x - CORNER.x, y - CORNER.y) < r;

/** The corner broken off: the outline's points there give way to a jagged edge (deeper for the layers inside, so the break has an ink edge). */
const bite: Bite = (pts, inset) => {
  const r = CORNER.r + inset * 0.22;
  const first = pts.findIndex((p) => inCorner(p.x, p.y, r));
  if (first < 0) return pts;
  const jag = [2.95, 2.55, 2.2, 1.85, 1.5].map((a, i) => {
    const d = r * (i % 2 === 0 ? 1 : 0.76);
    return { x: CORNER.x + Math.cos(a) * d, y: CORNER.y + Math.sin(a) * d };
  });
  const kept = pts.filter((p) => !inCorner(p.x, p.y, r));
  return [...kept.slice(0, first), ...jag, ...kept.slice(first)];
};

function cracks(g: Phaser.GameObjects.Graphics, lines: readonly Line[]): void {
  const stroke = (w: number, colour: number, off: number): void => {
    g.lineStyle(w, colour, 1);
    for (const l of lines) {
      g.beginPath();
      l.forEach(([x, y], i) => (i === 0 ? g.moveTo(x + off, y + off) : g.lineTo(x + off, y + off)));
      g.strokePath();
      // Round the joints.
      g.fillStyle(colour, 1);
      for (const [x, y] of l.slice(1, -1)) g.fillCircle(x + off, y + off, w / 2);
    }
  };
  stroke(5, ICE, 4.5);
  stroke(9, COLOUR.ink, 0);
}

/** The outline with points close enough together to be cut anywhere. */
function fine(inset: number): Pt[] {
  const pts = shieldOutline(SHIELD_HW - inset, SHIELD_HH - inset);
  return pts.flatMap((p, i) => {
    const q = pts[(i + 1) % pts.length] as Pt;
    const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 5));
    return Array.from({ length: n }, (_, k) => ({
      x: p.x + ((q.x - p.x) * k) / n,
      y: p.y + ((q.y - p.y) * k) / n,
    }));
  });
}

/** Piece `i` of `n`: a slice from the middle to the rim, in the shield's own layers. */
function drawShard(g: Phaser.GameObjects.Graphics, i: number, n: number): void {
  const TAU = Math.PI * 2;
  const mid = -Math.PI / 2 + ((i + 0.5) / n) * TAU;
  const slice = (inset: number, colour: number): void => {
    const half = Math.PI / n - inset * 0.004;
    const rim = fine(inset)
      .map((p) => {
        const d = Math.atan2(p.y, p.x) - mid;
        return { p, d: d - TAU * Math.round(d / TAU) };
      })
      .filter((q) => Math.abs(q.d) < half)
      .sort((a, b) => a.d - b.d)
      .map((q) => q.p);
    const tip = { x: Math.cos(mid) * inset * 0.7, y: Math.sin(mid) * inset * 0.7 };
    g.fillStyle(colour, 1).fillPoints([tip, ...rim], true);
  };
  slice(0, COLOUR.ink);
  slice(8, COLOUR.sunnyGold);
  slice(20, COLOUR.ink);
  slice(25, shade(COLOUR.waterBlue, i % 2 === 0 ? 0.95 : 0.7));
}

/** Bakes the three shields and the pieces (idempotent). */
export function prepareShieldWear(scene: Phaser.Scene): void {
  prepareShieldArt(scene);
  const [w, h] = [SHIELD_HW + 8, SHIELD_HH + 10];
  bakeGraphicsRect(scene, SHIELD_WEAR[1], w, h, (g) => {
    drawShield(g);
    cracks(g, FIRST);
  });
  bakeGraphicsRect(scene, SHIELD_WEAR[2], w, h, (g) => {
    drawShield(g, bite, (x, y) => inCorner(x, y, CORNER.r + 8));
    cracks(g, [...FIRST, ...SECOND]);
  });
  const n = DUEL_SHIELD.shards.count;
  for (let i = 0; i < n; i++) bakeGraphicsRect(scene, shardKey(i), w, h, (g) => drawShard(g, i, n));
}

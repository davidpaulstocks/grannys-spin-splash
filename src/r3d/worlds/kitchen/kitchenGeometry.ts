/** The Kitchen's still set as one geometry: the tiled wall with its window and hanging units, the lino floor, the run of cabinets with what stands on it, and the things on the floor (pure of Phaser; the stage's shader paints it). */

import type { BufferGeometry } from 'three';

import { pastView, seenAt, type Stage } from '../../diorama/dioramaRules';
import { Builder, blob, hazeAt, type Rgb } from '../../diorama/stageBuilder';
import { atSeen } from '../../diorama/stageProps';
import { KIND } from '../../diorama/stageMaterial';
import {
  COUNTER,
  FLOOR3,
  HANGING,
  LYING,
  ON_FLOOR,
  ON_FLOOR_WIDE,
  ON_TOP,
  ON_TOP_WIDE,
  SHADE,
  UPPER,
  WALL,
  WINDOW,
  type KitchenThing,
} from './kitchen.data';
import { boxOfK, SHEET_H, SHEET_W } from './kitchenSheet.data';

const INSET = 1.5;

/** A picture of the sheet standing with its foot's middle at (x, y, z) `h` high (real lengths), `lit` its brightness. */
export function kcard(
  b: Builder,
  s: Stage,
  name: string,
  x: number,
  y: number,
  z: number,
  h: number,
  o: { lit?: number; flip?: boolean | undefined; w?: number; root?: number } = {},
): void {
  const [bx, by, bw, bh] = boxOfK(name);
  const w = o.w ?? (h * bw) / bh;
  const u0 = (bx + INSET) / SHEET_W;
  const u1 = (bx + bw - INSET) / SHEET_W;
  const v0 = (by + INSET) / SHEET_H;
  const v1 = (by + bh - INSET) / SHEET_H;
  const l = o.flip ? u1 : u0;
  const r = o.flip ? u0 : u1;
  const haze = hazeAt(s, z / s.d) * 0.6;
  const hi = o.lit ?? 1;
  const lo = hi * (o.root ?? 1);
  const top: Rgb = [hi, hi, hi];
  const foot: Rgb = [lo, lo, lo];
  b.quad(
    b.point([x - w / 2, y + h, z], l, v0, top, 1, KIND.look, haze),
    b.point([x + w / 2, y + h, z], r, v0, top, 1, KIND.look, haze),
    b.point([x + w / 2, y, z], r, v1, foot, 1, KIND.look, haze),
    b.point([x - w / 2, y, z], l, v1, foot, 1, KIND.look, haze),
  );
}

/** A picture lying flat on the floor, `w` wide, turned `rot`. */
function lying(
  b: Builder,
  s: Stage,
  name: string,
  x: number,
  z: number,
  w: number,
  rot: number,
): void {
  const [bx, by, bw, bh] = boxOfK(name);
  const u0 = (bx + INSET) / SHEET_W;
  const u1 = (bx + bw - INSET) / SHEET_W;
  const v0 = (by + INSET) / SHEET_H;
  const v1 = (by + bh - INSET) / SHEET_H;
  const deep = (w * bh) / bw / 2;
  const c = Math.cos(rot);
  const n = Math.sin(rot);
  const haze = hazeAt(s, z / s.d) * 0.6;
  const p = (px: number, pz: number, u: number, v: number): number =>
    b.point(
      [x + px * c - pz * n, s.floorY + 1, z + px * n + pz * c],
      u,
      v,
      [1, 1, 1],
      1,
      KIND.look,
      haze,
    );
  b.quad(
    p(-w / 2, -deep, u0, v0),
    p(w / 2, -deep, u1, v0),
    p(w / 2, deep, u1, v1),
    p(-w / 2, deep, u0, v1),
  );
}

const grey = (v: number): Rgb => [v, v, v];

/** The tiled wall: a grid with its light falling from the window's side and from the foot to the top. */
function wall(b: Builder, s: Stage): void {
  const z = WALL.z;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * pastView(z, 0.2);
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const low = s.floorY - s.d * 0.05;
  const t = (s.height * (s.tall ? WALL.tile.tall : WALL.tile.wide)) / k;
  const rows = 6;
  const cols = 6;
  const ids: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    const f = r / rows;
    const y = low + (top - low) * f;
    ids.push([]);
    for (let c = 0; c <= cols; c++) {
      const x = ((c / cols) * 2 - 1) * w;
      const side = 1 - WALL.side * Math.max(0, (x / w) * 0.5 + 0.5 - 0.35);
      const lit = (WALL.foot + (WALL.top - WALL.foot) * f) * side;
      ids[r]?.push(
        b.point(
          [x, y, z * s.d],
          x / (2 * t) + 0.3,
          (top - y) / (2 * t),
          grey(lit),
          1,
          KIND.paint,
          hazeAt(s, z) * 0.5,
        ),
      );
    }
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      b.quad(
        ids[r]?.[c] ?? 0,
        ids[r]?.[c + 1] ?? 0,
        ids[r + 1]?.[c + 1] ?? 0,
        ids[r + 1]?.[c] ?? 0,
      );
}

/** The lino floor in strips, darker toward the eye and at the sides. */
function floor(b: Builder, s: Stage): void {
  const far = FLOOR3.far;
  const rows = Math.max(9, Math.ceil((FLOOR3.near - far) * 6));
  const cols = 6;
  const ids: number[][] = [];
  const period = s.width * (s.tall ? 0.9 : 0.5);
  for (let r = 0; r <= rows; r++) {
    const z = far + (FLOOR3.near - far) * (r / rows);
    const half = s.width / 2 / seenAt(z) + s.d * pastView(z, Math.max(0.16, -z * 0.14));
    ids.push([]);
    for (let c = 0; c <= cols; c++) {
      const x = (c / cols) * 2 - 1;
      const near = Math.max(0, z / FLOOR3.near);
      const lit = 1.02 - 0.26 * near - 0.16 * x * x;
      const px = x * half;
      const pz = z * s.d;
      ids[r]?.push(
        b.point(
          [px, s.floorY, pz],
          px / period + 0.25,
          pz / period,
          [lit, lit, lit * 0.97],
          1,
          KIND.grass,
          hazeAt(s, z) * 0.9,
        ),
      );
    }
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      b.quad(
        ids[r]?.[c] ?? 0,
        ids[r]?.[c + 1] ?? 0,
        ids[r + 1]?.[c + 1] ?? 0,
        ids[r + 1]?.[c] ?? 0,
      );
}

/** Where the worktop's top is (the foot of what stands on it) and the counter's height. */
export function counterOf(s: Stage): {
  z: number;
  k: number;
  h: number;
  top: number;
  half: number;
} {
  const z = COUNTER.z;
  const k = seenAt(z);
  const h = (s.height * (s.tall ? COUNTER.h.tall : COUNTER.h.wide)) / k;
  return { z: z * s.d, k, h, top: s.floorY + h * COUNTER.topShare, half: s.width / 2 / k };
}

/** The sum of the set. */
export function kitchenGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const scale = s.tall ? 1 : 1.6;
  wall(b, s);
  floor(b, s);

  // The window and clock on the wall.
  {
    const k = seenAt(WINDOW.z);
    const h = (s.height * (s.tall ? WINDOW.h.tall : WINDOW.h.wide)) / k;
    const seen = s.tall ? WINDOW.seen.tall : WINDOW.seen.wide;
    const y = atSeen(s, seen, WINDOW.z);
    kcard(b, s, 'window', (WINDOW.x * s.width) / 2 / k, y, WINDOW.z * s.d, h, { lit: 1.04 });
    const ck = seenAt(UPPER.z);
    const ch = (s.height * 0.05 * scale) / ck;
    kcard(
      b,
      s,
      'clock',
      (0.12 * s.width) / 2 / ck,
      atSeen(s, s.tall ? 0.3 : 0.36, UPPER.z),
      UPPER.z * s.d,
      ch,
    );
  }

  // Wall units, tiled along the wall.
  {
    const k = seenAt(UPPER.z);
    const h = (s.height * (s.tall ? UPPER.h.tall : UPPER.h.wide)) / k;
    const w = (h * 256) / 220;
    const y = atSeen(s, s.tall ? UPPER.foot.tall : UPPER.foot.wide, UPPER.z);
    const half = s.width / 2 / k + w;
    const n = Math.ceil(half / (w * 0.99));
    for (let i = -n; i <= n; i++) {
      const x = i * w * 0.99;
      if (Math.abs(x - (WINDOW.x * s.width) / 2 / k) < w * 0.85 + (s.tall ? 0 : 0)) continue;
      const name = UPPER.modules[(i + 40) % UPPER.modules.length] as string;
      kcard(b, s, name, x, y, UPPER.z * s.d, h, { lit: 0.92 + 0.04 * ((i + 40) % 3), root: 0.9 });
    }
    // The rail and what hangs from it.
    const hk = seenAt(HANGING.z);
    const railW = 0.5 * (s.width / 2 / hk);
    const railY = atSeen(s, s.tall ? HANGING.railSeen.tall : HANGING.railSeen.wide, HANGING.z);
    const cx = 0.68 * (s.width / 2 / hk);
    kcard(b, s, 'rail', cx, railY - railW / 15, HANGING.z * s.d, railW / 15, { w: railW });
    for (const it of HANGING.items) {
      const ih = (s.height * it.h * scale) / hk;
      kcard(
        b,
        s,
        it.name,
        it.x * (s.width / 2 / hk),
        railY - railW / 15 - ih + ih * 0.04,
        HANGING.z * s.d + 1,
        ih,
      );
    }
  }

  // The run of cabinets, and a soft dark where they meet the floor.
  const ct = counterOf(s);
  blob(b, [0, s.floorY, ct.z + ct.h * 0.1], ct.half * 1.3, ct.h * 0.22, SHADE.counter);
  const mw = (ct.h * 256) / 300;
  const n = Math.ceil((ct.half + mw) / (mw * 0.985));
  for (let i = -n; i <= n; i++) {
    const name = COUNTER.modules[(i + 60) % COUNTER.modules.length] as string;
    const lit = COUNTER.lit[(i + 60) % COUNTER.lit.length] ?? 1;
    kcard(b, s, name, i * mw * 0.985, s.floorY, ct.z, ct.h, { lit, root: 0.86 });
  }
  const tops: readonly KitchenThing[] = scale === 1 ? ON_TOP : ON_TOP_WIDE;
  for (const t of tops) {
    if (t.extra && !full) continue;
    const h = (s.height * t.h) / ct.k;
    const x = t.x * ct.half;
    blob(b, [x, ct.top, ct.z + 4], h * 0.5, h * 0.1, SHADE.thing);
    kcard(b, s, t.name, x, ct.top - h * 0.04, ct.z + 2, h, { flip: t.flip, root: 0.94 });
  }

  // On and lying on the floor.
  for (const l of LYING) {
    if (!full && l.name === 'peas') continue;
    lying(b, s, l.name, l.x * (s.width / 2 / seenAt(l.z)), l.z * s.d, l.w * s.width, l.rot ?? 0);
  }
  const floorThings: readonly KitchenThing[] = scale === 1 ? ON_FLOOR : ON_FLOOR_WIDE;
  const sorted = [...floorThings].sort((p, q) => p.z - q.z);
  for (const t of sorted) {
    if (t.extra && !full) continue;
    const k = seenAt(t.z);
    const h = (s.height * t.h) / k;
    const x = (t.x * s.width) / 2 / k;
    blob(b, [x + h * 0.04, s.floorY, t.z * s.d + h * 0.05], h * 0.34, h * 0.07, SHADE.thing);
    kcard(b, s, t.name, x, s.floorY, t.z * s.d, h, {
      flip: t.flip,
      lit: 1 - Math.max(0, t.z) * 0.1,
    });
  }
  return b.done();
}

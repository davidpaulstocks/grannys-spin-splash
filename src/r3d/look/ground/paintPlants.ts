/** The baked plants: grass tufts, leaf clumps for crowns, flowers, a pot, a trunk and a branch. */

import {
  INK,
  GREENS,
  at,
  between,
  blade,
  css,
  leaf,
  pick,
  soft,
  lump,
  type Col,
  type Ctx,
  type Dice,
} from './paintKit';

/** A tuft of grass: six to nine blades from one root, three greens. */
export function paintTuft(ctx: Ctx, w: number, h: number, r: Dice): void {
  const n = 6 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = w * (0.2 + 0.6 * t) + (r() - 0.5) * w * 0.08;
    const tall = h * between(r, 0.5, 0.96) * (1 - Math.abs(t - 0.5) * 0.45);
    const bend = (t - 0.5) * w * 0.55 + (r() - 0.5) * w * 0.2;
    const base = pick(r, GREENS);
    blade(
      ctx,
      x,
      h - 3,
      tall,
      between(r, 5, 9),
      bend,
      [base[0] * 0.55, base[1] * 0.62, base[2] * 0.5],
      [Math.min(1, base[0] * 1.22), Math.min(1, base[1] * 1.14), base[2] * 1.05],
    );
  }
}

/** A clump of leaves: a round cluster, darker inside and lit at its upper left, its rim ragged with leaf tips. */
export function paintClump(ctx: Ctx, w: number, h: number, r: Dice): void {
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.4;
  const ry = h * 0.38;
  const leaves: { x: number; y: number; a: number; d: number }[] = [];
  for (let i = 0; i < 34; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    leaves.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, a, d });
  }
  leaves.sort((p, q) => p.d - q.d);
  for (const l of leaves) {
    // Outward, with a little scatter; the sun is at the upper left.
    const sun = Math.max(0, (-Math.cos(l.a) + -Math.sin(l.a)) * 0.5);
    const lit = 0.72 + 0.4 * l.d * (0.4 + sun);
    leaf(
      ctx,
      l.x,
      l.y,
      l.a + (r() - 0.5) * 0.9,
      between(r, 26, 44),
      between(r, 9, 15),
      pick(r, GREENS),
      lit,
    );
  }
}

/** A trunk: flared foot, bark in vertical strokes, the sun side lighter, a fork at the top. */
export function paintTrunk(ctx: Ctx, w: number, h: number, r: Dice): void {
  const bark: Col = [0.42, 0.3, 0.2];
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h - 2);
  ctx.quadraticCurveTo(w * 0.3, h - 26, w * 0.34, h * 0.55);
  ctx.lineTo(w * 0.28, h * 0.22);
  ctx.lineTo(w * 0.06, 0);
  ctx.lineTo(w * 0.3, 0);
  ctx.lineTo(w * 0.5, h * 0.17);
  ctx.lineTo(w * 0.7, 0);
  ctx.lineTo(w * 0.94, 0);
  ctx.lineTo(w * 0.72, h * 0.22);
  ctx.lineTo(w * 0.66, h * 0.55);
  ctx.quadraticCurveTo(w * 0.7, h - 26, w * 0.9, h - 2);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, css(bark, 1, 1.25));
  g.addColorStop(0.55, css(bark));
  g.addColorStop(1, css(bark, 1, 0.62));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 46; i++) {
    const x = w * between(r, 0.1, 0.9);
    const y0 = h * r();
    ctx.strokeStyle = css(INK, between(r, 0.12, 0.34));
    ctx.lineWidth = between(r, 1, 2.4);
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.quadraticCurveTo(
      x + (r() - 0.5) * 6,
      y0 + 14,
      x + (r() - 0.5) * 4,
      y0 + between(r, 18, 46),
    );
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = css(INK, 0.8);
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** A limb from the left, tapering, with two twigs. */
export function paintBranch(ctx: Ctx, w: number, h: number, r: Dice): void {
  const bark: Col = [0.4, 0.29, 0.2];
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5 - 9);
  ctx.quadraticCurveTo(w * 0.5, h * 0.5 - 8, w * 0.96, h * 0.22);
  ctx.lineTo(w * 0.96, h * 0.3);
  ctx.quadraticCurveTo(w * 0.5, h * 0.5 + 6, 0, h * 0.5 + 9);
  ctx.closePath();
  ctx.fillStyle = css(bark);
  ctx.fill();
  ctx.strokeStyle = css(INK, 0.75);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (const [x, y, a] of [
    [0.45, 0.42, -0.9],
    [0.7, 0.34, 0.8],
  ] as const) {
    at(ctx, w * x, h * y, a, () => {
      ctx.fillStyle = css(bark, 1, 0.9);
      ctx.fillRect(0, -2, w * 0.3 * between(r, 0.7, 1), 4);
    });
  }
}

type Head = (ctx: Ctx, cx: number, cy: number, r: Dice) => void;

const petals =
  (n: number, len: number, wid: number, c: Col, dark: Col, mid: Col): Head =>
  (ctx, cx, cy) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      leaf(ctx, cx, cy, a, len, wid, c, 1.1);
    }
    ctx.beginPath();
    ctx.arc(cx, cy, len * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = css(mid);
    ctx.fill();
    ctx.strokeStyle = css(dark, 0.9);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };

const HEADS: Record<string, { head: Head; top: number }> = {
  poppy: {
    head: petals(5, 17, 13, [0.8, 0.2, 0.15], [0.3, 0.05, 0.08], [0.15, 0.1, 0.12]),
    top: 0.3,
  },
  daisy: {
    head: petals(12, 14, 4.4, [0.93, 0.92, 0.85], [0.5, 0.4, 0.1], [0.95, 0.75, 0.2]),
    top: 0.3,
  },
  butter: {
    head: petals(5, 12, 10, [0.95, 0.78, 0.18], [0.5, 0.35, 0.05], [0.98, 0.9, 0.4]),
    top: 0.3,
  },
  corn: {
    head: petals(9, 15, 4, [0.3, 0.42, 0.86], [0.1, 0.12, 0.4], [0.22, 0.25, 0.6]),
    top: 0.3,
  },
  cosmos: {
    head: petals(8, 16, 9, [0.9, 0.42, 0.6], [0.4, 0.1, 0.25], [0.95, 0.8, 0.25]),
    top: 0.3,
  },
  lavender: {
    head: (ctx, cx, cy, r) => {
      for (let i = 0; i < 16; i++) {
        const y = cy - 22 + i * 4.4;
        const k = 1 - Math.abs(i - 8) / 14;
        for (const s of [-1, 1])
          at(ctx, cx + s * 2, y, s * 0.6 - Math.PI / 2 + 0.1, () => {
            ctx.fillStyle = css([0.5, 0.34, 0.74], 1, 0.9 + r() * 0.25);
            ctx.beginPath();
            ctx.ellipse(4 * k + 2, 0, 5 * k + 2, 2.4, 0, 0, Math.PI * 2);
            ctx.fill();
          });
      }
    },
    top: 0.46,
  },
};

/** A flower of one kind: a curved stem, two leaves, a head. */
export function paintFlower(ctx: Ctx, name: string, w: number, h: number, r: Dice): void {
  const kind = HEADS[name];
  if (!kind) return;
  const cx = w / 2;
  const topY = h * kind.top * 0.9 + 8;
  const lean = between(r, -6, 6);
  ctx.beginPath();
  ctx.moveTo(cx, h - 2);
  ctx.quadraticCurveTo(cx + lean * 0.2, h * 0.6, cx + lean, topY);
  ctx.strokeStyle = css(GREENS[2] ?? INK);
  ctx.lineWidth = 3.2;
  ctx.stroke();
  leaf(ctx, cx, h * 0.8, -0.5, 22, 6, GREENS[1] ?? INK);
  leaf(ctx, cx, h * 0.66, Math.PI + 0.5, 20, 5.4, GREENS[0] ?? INK);
  kind.head(ctx, cx + lean, topY, r);
}

/** A terracotta pot with leaves and three red flowers. */
export function paintPot(ctx: Ctx, w: number, h: number, r: Dice): void {
  for (let i = 0; i < 9; i++)
    leaf(
      ctx,
      w / 2,
      h * 0.52,
      -Math.PI / 2 + (i - 4) * 0.32,
      between(r, 26, 38),
      8,
      pick(r, GREENS),
    );
  for (const [x, y] of [
    [0.3, 0.2],
    [0.55, 0.12],
    [0.72, 0.26],
  ] as const)
    HEADS.poppy?.head(ctx, w * x, h * y + 6, r);
  const clay: Col = [0.74, 0.4, 0.26];
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.52);
  ctx.lineTo(w * 0.8, h * 0.52);
  ctx.lineTo(w * 0.7, h - 3);
  ctx.lineTo(w * 0.3, h - 3);
  ctx.closePath();
  const g = ctx.createLinearGradient(w * 0.2, 0, w * 0.8, 0);
  g.addColorStop(0, css(clay, 1, 1.2));
  g.addColorStop(1, css(clay, 1, 0.7));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = css(INK, 0.75);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = css(clay, 1, 1.1);
  ctx.fillRect(w * 0.16, h * 0.46, w * 0.68, h * 0.1);
  ctx.strokeRect(w * 0.16, h * 0.46, w * 0.68, h * 0.1);
  soft(ctx, w / 2, h * 0.5, w * 0.3, 3, [0.2, 0.14, 0.1], 0.5);
  void lump;
}

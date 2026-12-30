/** The little painter the landmark kits share: flat silhouette fills with a darker tone for windows and a lighter one for the sunlit edge, and a soft ink outline. Coordinates are shares of the canvas (0 to 1, y down). */

export interface Paint {
  readonly g: CanvasRenderingContext2D;
  readonly w: number;
  readonly h: number;
  readonly fill: string;
  readonly dark: string;
  readonly light: string;
}

const OUTLINE = 'rgba(31,33,56,0.38)';

/** A '#rrggbb' colour scaled brighter or darker (pure, unit-tested). */
export function tone(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number): number => Math.min(255, Math.max(0, Math.round(v * f)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

export function paintFor(g: CanvasRenderingContext2D, w: number, h: number, tint: string): Paint {
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.lineWidth = Math.max(2, w / 110);
  g.strokeStyle = OUTLINE;
  return { g, w, h, fill: tint, dark: tone(tint, 0.78), light: tone(tint, 1.18) };
}

type Pt = readonly [number, number];

export function poly(p: Paint, pts: readonly Pt[], col: string = p.fill): void {
  p.g.beginPath();
  pts.forEach(([x, y], i) => (i ? p.g.lineTo(x * p.w, y * p.h) : p.g.moveTo(x * p.w, y * p.h)));
  p.g.closePath();
  p.g.fillStyle = col;
  p.g.fill();
  p.g.stroke();
}

export function box(p: Paint, x: number, y: number, w: number, h: number, col: string = p.fill): void {
  poly(p, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col);
}

/** A disc: `r` is a share of the canvas's width. */
export function disc(p: Paint, x: number, y: number, r: number, col: string = p.fill, line = true): void {
  p.g.beginPath();
  p.g.ellipse(x * p.w, y * p.h, r * p.w, r * p.w, 0, 0, Math.PI * 2);
  p.g.fillStyle = col;
  p.g.fill();
  if (line) p.g.stroke();
}

/** A half disc standing on a line (a dome). */
export function dome(p: Paint, x: number, y: number, r: number, col: string = p.fill): void {
  p.g.beginPath();
  p.g.ellipse(x * p.w, y * p.h, r * p.w, r * p.w, 0, Math.PI, Math.PI * 2);
  p.g.closePath();
  p.g.fillStyle = col;
  p.g.fill();
  p.g.stroke();
}

/** A row of small lit or dark windows. */
export function windows(p: Paint, x: number, y: number, cols: number, rows: number, dx: number, dy: number, s: number): void {
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      p.g.fillStyle = p.dark;
      p.g.fillRect((x + c * dx) * p.w, (y + r * dy) * p.h, s * p.w, s * p.w);
    }
}

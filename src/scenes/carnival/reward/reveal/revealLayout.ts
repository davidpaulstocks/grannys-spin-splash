/** Where everything on the winner's card stands, for a screen of any shape (pure, unit-tested). Upright the gang stands along the card's bottom edge; sideways it stands beside the card. */

export interface ScreenBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Something standing: its middle across, the line its feet are on, its height (from the card's middle). */
export interface Stand {
  readonly x: number;
  readonly foot: number;
  readonly h: number;
}

export interface RevealLayout {
  readonly portrait: boolean;
  /** The card's middle on the screen and its size. */
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
  /** The frame round the painting. */
  readonly rim: number;
  readonly villain: Stand;
  readonly cage: Stand;
  readonly name: {
    readonly y: number;
    readonly maxW: number;
    readonly size: number;
    readonly h: number;
  };
  readonly flag: { readonly x: number; readonly y: number; readonly h: number };
  readonly badge: { readonly x: number; readonly y: number; readonly d: number };
  readonly gang: readonly Stand[];
  /** How far outside the card the fuse burns. */
  readonly fuseGap: number;
}

export const CARD_SHARE = { upright: 0.88, sideways: 0.46 } as const;
/** How much of the villain is hidden behind the card he leans over. */
export const VILLAIN_TUCK = 0.24;

export function revealLayout(s: ScreenBox): RevealLayout {
  const sw = s.right - s.left;
  const sh = s.bottom - s.top;
  const portrait = sh > sw;
  const w = portrait ? Math.min(sw * CARD_SHARE.upright, sh * 0.62) : sw * CARD_SHARE.sideways;
  const h = portrait ? w * 0.92 : Math.min(w * 0.62, sh * 0.5);
  const villainH = h * (portrait ? 0.72 : 0.62);
  const nameSize = Math.min(portrait ? 84 : 60, w * 0.13);
  const nameH = nameSize * 1.5;
  // The card and the villain over it are centred together, his head and the name's plate both on the screen.
  const over = villainH * (1 - VILLAIN_TUCK);
  const cy = (s.top + s.bottom) / 2 + (over - nameH / 2) / 2;
  const gangH = h * (portrait ? 0.34 : 0.46);
  const cx = (s.left + s.right) / 2 - (portrait ? 0 : sw * 0.11);
  const beside = s.right - (cx + w / 2);
  const gang: Stand[] = portrait
    ? [-0.31, 0, 0.31].map((k) => ({ x: k * w, foot: h / 2 - nameH * 0.42, h: gangH }))
    : [0.22, 0.5, 0.78].map((k, i) => ({
        x: w / 2 + beside * k,
        foot: h / 2 - (i === 1 ? gangH * 0.72 : 0),
        h: gangH,
      }));
  return {
    portrait,
    cx,
    cy,
    w,
    h,
    rim: Math.max(10, w * 0.024),
    villain: { x: -w * 0.16, foot: -h / 2 + villainH * VILLAIN_TUCK, h: villainH },
    cage: { x: w * 0.25, foot: -h / 2 + 4, h: villainH * 0.7 },
    name: { y: h / 2, maxW: w * 0.84, size: nameSize, h: nameH },
    flag: { x: -w / 2 + w * 0.13, y: -h / 2 + h * 0.09, h: Math.max(44, w * 0.095) },
    badge: { x: w / 2 - w * 0.08, y: -h / 2 + h * 0.12, d: Math.max(84, w * 0.17) },
    gang,
    fuseGap: 15,
  };
}

/** `n` points evenly along a rounded box `w` by `h` with corners of `r`, clockwise from its top middle, each with the edge's direction. */
export function ringPoints(
  w: number,
  h: number,
  r: number,
  n: number,
): { readonly x: number; readonly y: number; readonly a: number }[] {
  const arc = (Math.PI / 2) * r;
  const legs = [w / 2 - r, arc, h - 2 * r, arc, w - 2 * r, arc, h - 2 * r, arc, w / 2 - r];
  const total = legs.reduce((a, b) => a + b, 0);
  const corner = (cx: number, cy: number, from: number, d: number) => {
    const t = from + d / r;
    return { x: cx + Math.sin(t) * r, y: cy - Math.cos(t) * r, a: t };
  };
  const X = w / 2 - r;
  const Y = h / 2 - r;
  const on = (leg: number, d: number): { x: number; y: number; a: number } => {
    const q = Math.PI / 2;
    if (leg === 0) return { x: d, y: -h / 2, a: 0 };
    if (leg === 1) return corner(X, -Y, 0, d);
    if (leg === 2) return { x: w / 2, y: -Y + d, a: q };
    if (leg === 3) return corner(X, Y, q, d);
    if (leg === 4) return { x: X - d, y: h / 2, a: 2 * q };
    if (leg === 5) return corner(-X, Y, 2 * q, d);
    if (leg === 6) return { x: -w / 2, y: Y - d, a: 3 * q };
    if (leg === 7) return corner(-X, -Y, 3 * q, d);
    return { x: -X + d, y: -h / 2, a: 4 * q };
  };
  return Array.from({ length: n }, (_, i) => {
    let d = ((i + 0.5) / n) * total;
    let leg = 0;
    while (leg < 8 && d > (legs[leg] ?? 0)) d -= legs[leg++] ?? 0;
    return on(leg, d);
  });
}

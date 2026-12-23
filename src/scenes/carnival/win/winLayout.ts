/**
 * Where the end of a place stands (pure, unit-tested), in the game's logical px. One picture at a
 * time, so each can be big: the singer in the middle of the open stage with the band's pip under its
 * feet; once the singer has dropped into the pip, the map card takes the stage above it. The welcome
 * back's card stands alone in the middle. Nothing covers the HUD's strip or Granny's launcher.
 */

export interface WinView {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly portrait: boolean;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface WinLayout {
  /** The map card: its picture's centre and size. */
  readonly card: Rect;
  /** The singer: where its feet stand and how tall it is. */
  readonly hero: { readonly x: number; readonly y: number; readonly h: number };
  /** The star burst behind it: its middle and radius. */
  readonly burst: { readonly x: number; readonly y: number; readonly r: number };
  /** The band's pip. */
  readonly pip: Rect;
  readonly portrait: boolean;
  readonly centreX: number;
}

/** The card is this shape (the pictures `tools/cut-journey.py` cuts are too). */
export const CARD_ASPECT = 1.6;
/** The card's frame outside its picture: paper rim, ink edge and shadow (`winArt.CARD_LOOK`). */
export const CARD_FRAME = 26;
/** The pip's size, and the air between it and the card above it. */
export const PIP_SIZE = { w: 176, h: 64 } as const;
const PIP_GAP = 14;
/** The HUD's strip at the top (coins, hearts; the rail while playing). */
const HUD_STRIP_PX = { portrait: 96, landscape: 84 } as const;
const EDGE_PX = 20;
const CARD_MAX_W = 700;
/** The launcher's top when none is drawn, from the view's bottom, and the air kept above it. */
const RIG_TOP_FROM_BOTTOM = { portrait: 448, landscape: 206 } as const;
const RIG_AIR = 18;
const HERO = { share: 0.62, min: 170, max: 250, burst: 0.95 } as const;

/** The open stage between the HUD's strip and the launcher. */
function stage(v: WinView, rigTop: number | null): { top: number; bottom: number } {
  const k = v.portrait ? 'portrait' : 'landscape';
  const top = v.top + HUD_STRIP_PX[k];
  const bottom = (rigTop ?? v.top + v.height - RIG_TOP_FROM_BOTTOM[k]) - RIG_AIR;
  return { top, bottom: Math.max(top + 120, bottom) };
}

/** The card's picture size for a stage `room` px tall (frame included). */
function cardSize(v: WinView, room: number): { w: number; h: number } {
  const w = Math.min(
    CARD_MAX_W,
    v.width - 2 * (EDGE_PX + CARD_FRAME),
    Math.max(0, room - 2 * CARD_FRAME) * CARD_ASPECT,
  );
  return { w, h: w / CARD_ASPECT };
}

export function winLayout(v: WinView, rigTop: number | null): WinLayout {
  const cx = v.left + v.width / 2;
  const s = stage(v, rigTop);
  let card: Rect;
  let pip: Rect;
  if (v.portrait) {
    // Upright: the card and the pip under it stand as one group in the middle of the stage.
    const { w, h } = cardSize(v, s.bottom - s.top - PIP_GAP - PIP_SIZE.h);
    const group = h + 2 * CARD_FRAME + PIP_GAP + PIP_SIZE.h;
    const top = s.top + Math.max(0, (s.bottom - s.top - group) / 2);
    card = { x: cx, y: top + CARD_FRAME + h / 2, w, h };
    pip = { ...PIP_SIZE, x: cx, y: card.y + h / 2 + CARD_FRAME + PIP_GAP + PIP_SIZE.h / 2 };
  } else {
    // Sideways height is short and width is not: the card takes the stage's height and the pip
    // stands beside its lower right corner.
    const { w, h } = cardSize(v, s.bottom - s.top);
    card = { x: cx, y: (s.top + s.bottom) / 2, w, h };
    const x = cx + w / 2 + CARD_FRAME + PIP_GAP + PIP_SIZE.w / 2;
    pip = { ...PIP_SIZE, x, y: card.y + h / 2 - PIP_SIZE.h / 2 };
  }
  // The singer stands in the middle where the card's lower edge will be; it drops into the pip.
  const heroH = Math.min(HERO.max, Math.max(HERO.min, card.h * HERO.share));
  const feet = card.y + card.h / 2;
  return {
    card,
    hero: { x: cx, y: feet, h: heroH },
    burst: { x: cx, y: feet - heroH / 2, r: heroH * HERO.burst },
    pip,
    portrait: v.portrait,
    centreX: cx,
  };
}

/** The welcome back's card: alone, as big as the stage allows, in its middle. */
export function welcomeCard(v: WinView, rigTop: number | null): Rect {
  const s = stage(v, rigTop);
  const { w, h } = cardSize(v, s.bottom - s.top);
  return { x: v.left + v.width / 2, y: (s.top + s.bottom) / 2, w, h };
}

/** Whether two boxes (centre and size) overlap by more than `slack` px each way. */
export function overlaps(a: Rect, b: Rect, slack = 0): boolean {
  return (
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 - slack && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - slack
  );
}

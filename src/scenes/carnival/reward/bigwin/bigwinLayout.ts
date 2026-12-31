/**
 * Where the Big Win's three prizes stand (pure, unit-tested), logical px: the gold number at the top of
 * the stage, the friend left of centre and the blaster right (upright the friend is nearer the middle),
 * the band's pip exactly where the win moment draws its own. Nothing covers the HUD's strip or her launcher.
 */

import { winLayout, type Rect, type WinView } from '../../win/winLayout';

export interface BigWinLayout {
  /** The big number's middle and its scale, and the row of icons under it. */
  readonly gold: { readonly x: number; readonly y: number; readonly scale: number };
  readonly iconsY: number;
  readonly iconGap: number;
  /** Where the cage explodes, and where the friend then lands, front and centre, with its name under it: middles and heights. */
  readonly cage: { readonly x: number; readonly y: number; readonly h: number };
  readonly tada: { readonly x: number; readonly y: number; readonly h: number };
  readonly tadaNameY: number;
  /** The friend's middle and height beside the blaster (the first win). */
  readonly hero: { readonly x: number; readonly y: number; readonly h: number };
  /** Its name there. */
  readonly nameY: number;
  /** Where the blaster spins, and its width. */
  readonly hang: { readonly x: number; readonly y: number; readonly h: number };
  /** The BUY button under it: its middle and size. */
  readonly buy: {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
  };
  /** The blaster's NEW flag and name, just over her launcher. */
  readonly flag: { readonly x: number; readonly y: number };
  readonly pip: Rect;
}

const STRIP = { portrait: 150, landscape: 92 } as const;
const FALLBACK_RIG = { portrait: 448, landscape: 206 } as const;

export function bigWinLayout(v: WinView, rigTop: number | null): BigWinLayout {
  const k = v.portrait ? 'portrait' : 'landscape';
  const cx = v.left + v.width / 2;
  const top = v.top + STRIP[k];
  const bottom = (rigTop ?? v.top + v.height - FALLBACK_RIG[k]) - 18;
  const room = Math.max(240, bottom - top);
  const goldY = top + (v.portrait ? 60 : 44);
  const iconsY = goldY + (v.portrait ? 92 : 68);
  // The friend and the blaster share what is left under the icons.
  const under = iconsY + 34;
  const flagY = bottom - (v.portrait ? 60 : 24);
  // Sideways it stands beside the launcher, so it may reach down past its top.
  const heroFoot = bottom + (v.portrait ? 0 : 60);
  const heroH = Math.min(v.portrait ? 340 : 250, Math.max(130, (heroFoot - under) * 0.74));
  const heroY = Math.min(under + (heroFoot - under) * 0.5, heroFoot - heroH / 2);
  // The explosion has the stage to itself: all of it from the HUD to her launcher.
  const foot = bottom - (v.portrait ? 96 : 34);
  const tadaH = Math.min(v.portrait ? 520 : 340, (foot - top) * 0.9);
  const cageH = Math.min(tadaH * 1.12, foot - top);
  const hang = {
    x: cx + (v.portrait ? v.width * 0.24 : 270),
    y: under + room * (v.portrait ? 0.24 : 0.22),
    h: v.portrait ? 250 : 220,
  };
  const buy = v.portrait ? { w: 300, h: 116 } : { w: 270, h: 98 };
  const { pip } = winLayout(v, rigTop);
  return {
    cage: { x: cx, y: foot - cageH / 2, h: cageH },
    tada: { x: cx, y: foot - tadaH / 2, h: tadaH },
    tadaNameY: foot + (v.portrait ? 44 : 24),
    gold: { x: cx, y: goldY, scale: v.portrait ? 1.5 : 1.15 },
    iconsY,
    iconGap: v.portrait ? 84 : 72,
    hero: { x: cx - (v.portrait ? v.width * 0.17 : 250), y: heroY, h: heroH },
    nameY: heroY + heroH / 2 + 26,
    hang,
    buy: {
      ...buy,
      x: Math.min(hang.x, v.left + v.width - buy.w / 2 - 34),
      y: hang.y + hang.h * 0.42 + buy.h / 2 + 24,
    },
    flag: { x: cx, y: flagY },
    // The band's count on the friend's side: the blaster and its button have the other.
    pip: { ...pip, x: cx - (v.portrait ? v.width * 0.2 : 250), y: v.portrait ? pip.y : bottom },
  };
}

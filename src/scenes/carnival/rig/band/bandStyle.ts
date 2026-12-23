/**
 * Which band a launcher wears (pure, unit-tested): the tier's kind and ties, coloured from the
 * launcher's three catalogue colours, then its material's theme, then any hand-set override. An id
 * the catalogue does not know gets a plain red rubber band, so every launcher has a good band.
 */

import { RARITY_ORDER, type GunRarity } from '../../../../entities/gun/gun.types';
import { rowOf } from '../../launchers/catalogRules';
import { chroma, fromHsl, hueGap, mixColour, toHsl } from '../../projlook/palette';
import { shade } from '../../../../utils/colour';
import {
  BAND_COLOUR,
  BAND_OVERRIDES,
  MATERIAL_THEME,
  SHIMMER_FROM_TIER,
  SPARKLE_FROM_TIER,
  TIER_BIND,
  TIER_KIND,
} from './band.data';
import type { BandKind, BandStyle } from './band.types';

/** True for a colour with a hue worth showing (not a grey, not near white or black). */
export function isVivid(c: number): boolean {
  const { l } = toHsl(c);
  return chroma(c) >= 0.22 && l >= 0.18 && l <= 0.86;
}

/** A colour brought into a band's range: saturated enough to read, never paper-white or ink-black. */
export function bandTone(c: number): number {
  const { h, s, l } = toHsl(c);
  if (chroma(c) < 0.06) return fromHsl(h, s, Math.max(0.3, Math.min(0.72, l)));
  return fromHsl(h, Math.max(0.55, Math.min(0.9, s)), Math.max(0.38, Math.min(0.64, l)));
}

/** The body and second colour from a launcher's three: the first vivid one, then one of another hue. */
export function pickColours(colours: readonly number[]): { main: number; accent: number } {
  const vivid = colours.filter(isVivid);
  const main = bandTone(vivid[0] ?? colours[0] ?? BAND_COLOUR.redRubber);
  const mh = toHsl(main).h;
  const other = vivid.find((c) => hueGap(toHsl(c).h, mh) >= 30);
  const accent = other !== undefined ? bandTone(other) : fromHsl(mh + 150, 0.7, 0.62);
  return { main, accent };
}

/** True for a warm hue (red, orange, pink): pocket rubber is red then, black otherwise. */
function isWarm(c: number): boolean {
  const h = toHsl(c).h;
  return h < 50 || h > 290;
}

/** The style a tier and its colours give, before themes and overrides. */
export function tierStyle(rarity: GunRarity, colours: readonly number[]): BandStyle {
  const tier = Math.max(0, RARITY_ORDER.indexOf(rarity));
  const kind: BandKind = TIER_KIND[rarity] ?? 'rubber';
  const { main, accent } = pickColours(colours);
  const glow = mixColour(main, 0xffffff, 0.65);
  const metal = tier >= 3 ? BAND_COLOUR.gold : BAND_COLOUR.silver;
  const bind = TIER_BIND[rarity] ?? 'cord';
  const base: BandStyle = {
    kind,
    main,
    accent,
    glow,
    bind,
    bindColour:
      bind === 'cord' ? (tier === 0 ? BAND_COLOUR.twine : accent) : bind === 'ring' ? glow : metal,
    leather:
      tier < 2 ? BAND_COLOUR.leather : mixColour(BAND_COLOUR.leather, shade(main, 0.5), 0.55),
    stitch: tier < 2 ? BAND_COLOUR.cream : mixColour(accent, 0xffffff, 0.4),
    shimmer: tier >= SHIMMER_FROM_TIER,
    sparkle: tier >= SPARKLE_FROM_TIER,
  };
  if (kind === 'rubber') {
    const rubber = isWarm(main) ? BAND_COLOUR.redRubber : BAND_COLOUR.blackRubber;
    return { ...base, main: rubber, glow: mixColour(rubber, 0xffffff, 0.45) };
  }
  if (kind === 'chain' || kind === 'rope') {
    const gold = kind === 'chain' ? BAND_COLOUR.gold : mixColour(BAND_COLOUR.gold, main, 0.35);
    return { ...base, main: gold, accent: main, glow: 0xfff4c8 };
  }
  if (kind === 'energy') return { ...base, leather: BAND_COLOUR.darkLeather, stitch: glow };
  return base;
}

/** The band launcher `id` wears. */
export function bandStyleFor(id: string): BandStyle {
  const row = rowOf(id);
  const base = row
    ? tierStyle(row.rarity, row.colours)
    : tierStyle('common', [BAND_COLOUR.redRubber]);
  const theme = row ? (MATERIAL_THEME[row.material] ?? {}) : {};
  const own = BAND_OVERRIDES[id] ?? {};
  const out: BandStyle = { ...base, ...theme, ...own };
  // A themed band whose colours changed keeps its ring and glow in step with them.
  const glow =
    own.glow ??
    theme.glow ??
    (out.main !== base.main ? mixColour(out.main, 0xffffff, 0.65) : out.glow);
  const bindColour = own.bindColour ?? (out.bind === 'ring' ? glow : out.bindColour);
  return { ...out, glow, bindColour };
}

/** A stable name for a style, so two launchers with the same band share its pictures. */
export function styleKey(s: BandStyle): string {
  const hex = (c: number): string => c.toString(16).padStart(6, '0');
  return [
    s.kind,
    hex(s.main),
    hex(s.accent),
    hex(s.glow),
    s.bind,
    hex(s.bindColour),
    hex(s.leather),
    hex(s.stitch),
  ].join('_');
}

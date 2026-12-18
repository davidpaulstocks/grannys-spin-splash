/** Numbers for musician variants: what they pay, how they arrive and how they look. */

/** The kinds of variant, weakest first. A musician keeps only its best. */
export type VariantKind = 'shiny' | 'wet' | 'rainbow' | 'gold';

/** Every kind, in the order used for tie-breaks (earlier wins a tie). */
export const VARIANT_KINDS: readonly VariantKind[] = ['shiny', 'wet', 'rainbow', 'gold'];

/** How many times as much each variant pays. */
export const VARIANT_MULTIPLIER: Readonly<Record<VariantKind, number>> = {
  shiny: 2,
  wet: 2,
  rainbow: 3,
  gold: 5,
};

/** Odds of a purchased seat arriving shiny: one in twelve. */
export const SHINY_CHANCE = 1 / 12;
/** A player who has bought this many seats and has seen no shiny gets one. */
export const SHINY_GUARANTEE_PURCHASE = 6;
/** Chance a musician that reaches full speed in rain turns Wet. */
export const WET_CHANCE = 0.5;

/** The funnel's names for each variant (`variant/<name>/first`). */
export const VARIANT_FUNNEL: Readonly<Record<VariantKind, string>> = {
  shiny: 'shiny',
  wet: 'wet',
  rainbow: 'rainbow',
  gold: 'gold',
};

/** The tint a variant gives the blades, the colour of its backing ring and of its badge. */
export const VARIANT_LOOK: Readonly<
  Record<VariantKind, { readonly tint: number; readonly ring: number; readonly badge: number }>
> = {
  shiny: { tint: 0xfff2b0, ring: 0xffd54a, badge: 0xffd54a },
  wet: { tint: 0xa8dcff, ring: 0x4db3e5, badge: 0x4db3e5 },
  rainbow: { tint: 0xffd0ec, ring: 0xff6ba8, badge: 0xff6ba8 },
  gold: { tint: 0xffc93c, ring: 0xffa800, badge: 0xffc93c },
};

/** Badge size in logical px, and the ring's width past the spinner's edge. */
export const BADGE_SIZE_PX = 22;
export const RING_MARGIN_PX = 6;
export const RING_WIDTH_PX = 5;
export const RING_ALPHA = 0.8;
/** Where the badge sits, as a share of the spinner's radius from its centre (upper right). */
export const BADGE_OFFSET_SHARE = 0.78;
/** Stars thrown when a variant appears. */
export const VARIANT_BURST_SCALE = 1.4;

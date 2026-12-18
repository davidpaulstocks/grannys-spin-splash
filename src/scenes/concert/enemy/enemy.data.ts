/**
 * The Concert's wall enemies (owner, 2026-12-18: "a big splodge you have to blast away" and
 * "granny's bloomers"): every number of how they come, what they cover, how much water clears
 * them and what they pay. The dirt splat and the bloomers replace the Dry-lings in the Concert.
 */

/** What can land on the wall. */
export type EnemyKind = 'splat' | 'bloomers';

/** The two colours of dirt. */
export type SplatColour = 'mud' | 'slime';

/** The splat's baked shapes. */
export const SPLAT_VARIANTS = 3;
export const SPLAT_COLOURS: readonly SplatColour[] = ['mud', 'slime'];

/** Draw depth: over the instruments and their rings, under the water jet (20) and the splashes (21). */
export const ENEMY_DEPTH = 15;
/** The danger badge sits just above the enemy. */
export const ENEMY_BADGE_DEPTH = 16;

/** Water that clears each kind, ms of a steady stream (a particle counts `PARTICLE_WATER_MS`). */
export const ENEMY_WATER_MS: Readonly<Record<EnemyKind, number>> = { splat: 1800, bloomers: 900 };
export const ENEMY_PARTICLE_WATER_MS = 60;
/** A blast (a tap or click) chips this much off. */
export const ENEMY_TAP_WATER_MS = 280;

/** An enemy nobody cleans leaves by itself after this long, ms. */
export const ENEMY_STAY_MS: Readonly<Record<EnemyKind, number>> = {
  splat: 25_000,
  bloomers: 20_000,
};
/** The last stretch in which it is drying and flaking (splat) or loosening (bloomers), ms. */
export const ENEMY_LEAVING_MS = 3000;
/** An untouched enemy shivers after this long, ms, for this long, every `NAG_EVERY_MS`. */
export const NAG_AFTER_MS = 5000;
export const NAG_SHIVER_MS = 600;
export const NAG_EVERY_MS = 2200;

/** The aim takes an enemy within this much beyond its body, px (the pointer on it also counts). */
export const ENEMY_AIM_REACH_PX = 40;
/** Water hits the enemy within this share of its drawn radius. */
export const ENEMY_HIT_SHARE = 0.9;
/** Space round the covered instruments inside the cover, px. */
export const COVER_PAD_PX = 26;

/** Clearing one pays this many full-band ticks (a treat is about the same), at least one coin. */
export const ENEMY_BONUS_TICKS = 6;
/** The coins thrown from the freed instruments. */
export const ENEMY_BONUS_THROWERS = 3;

/** How often an enemy comes (live ms in a place; the Garden waits for its two minutes). */
export const ENEMY_FIRST_MS = { garden: 120_000, other: 45_000 } as const;
export const ENEMY_GAP_MS = { min: 40_000, max: 70_000 } as const;
/** The place index from which bloomers alternate with splats (the Garden is 0). */
export const BLOOMERS_FROM_PLACE = 1;
/** The Garden sends its visitors (thief, blocker) only once it has this many musicians. */
export const GARDEN_VARIETY_SEATS = 6;
/** Bloomers are rarer: the gap after them is this many times as long. */
export const BLOOMERS_GAP_FACTOR = 1.3;

/** How many instruments it covers: the first is one, then two to four by the place, never half the band or more. */
export const COVER_MAX = 4;
export const COVER_PLACES_PER_EXTRA = 6;

/** Splat look: the radius of the mass in the picture before any arms or drips, px. */
export const SPLAT_BODY_RADIUS_PX = 118;
export const SPLAT_HALF_SIZE_PX = 205;
/** How much a splat shrinks and fades as it thins (at full progress). */
export const SPLAT_THIN_SCALE = 0.4;
export const SPLAT_THIN_ALPHA = 0.5;
/** Slow drips slide down from it: every this long (ms) at rest, quicker when thin. */
export const DRIP_EVERY_MS = { rest: 1100, thin: 380 } as const;
export const DRIP_SLIDE_PX = { min: 60, max: 110 } as const;
export const DRIP_SLIDE_MS = 1900;
/** Droplets flung out on impact and in the wash cascade. */
export const IMPACT_DROPLETS = 12;
export const WASH_DROPLETS = 18;

/** Bloomers look: the picture's half width and height, and the pegged line's length across it, px. */
export const BLOOMERS_HALF_W_PX = 170;
export const BLOOMERS_HALF_H_PX = 150;
export const BLOOMERS_FLAP_DEG = 7;
export const BLOOMERS_FLAP_HZ = 1.7;

/** The camera on a splat landing. */
export const SPLAT_SHAKE = { ms: 190, strength: 0.006 } as const;
export const SPLAT_FLASH_MS = 160;
/** The danger badge shows this long, ms. */
export const BADGE_MS = 1800;

/** The dirt: body, rim, highlight. */
export const DIRT_PALETTE: Readonly<
  Record<
    SplatColour,
    { readonly body: number; readonly rim: number; readonly light: number; readonly flake: number }
  >
> = {
  mud: { body: 0x6e4a28, rim: 0x35210f, light: 0xb98a55, flake: 0x4f3319 },
  slime: { body: 0x7f9d2b, rim: 0x3c5212, light: 0xd2ee6a, flake: 0x5c7a1c },
};
/** The bloomers: cream cloth, dots, frill shadow. */
export const BLOOMERS_PALETTE = {
  cloth: 0xfff1d6,
  shade: 0xe6cfa6,
  dots: 0xff6ba8,
  peg: 0xff8a3d,
} as const;

/**
 * Every number of the Colour-In Tour (docs/FINAL_STRATEGY.md, section 3), named and grouped. LEAD
 * ONLY: a helper never edits this file and never hard-codes one of these. A lane that needs a
 * number of its own puts it in a `<lane>.data.ts` in its own folder and names it in its hand-back.
 * Units are in each name or comment: `_MS` milliseconds, `_S` seconds of water at soak power 1,
 * `_PX` logical px (the 1280x720 design box), shares are 0 to 1.
 */

import type { CastSize } from './restore.types';

// ---------------------------------------------------------------------------------------------
// 3.1 Pace and feel: the opening
// ---------------------------------------------------------------------------------------------

/** How a first-ever launch opens: `'gust'` (Sir Blowdry blows the coloured Garden grey) or `'faded'` (no sweep). */
export const OPENING: 'gust' | 'faded' = 'gust';
/** The coloured first frame holds this long before the gust, ms. */
export const OPENING_POSTER_MS = 350;
/** Sir Blowdry's crossing, ms. */
export const GUST_SWEEP_MS = 1500;
/** Any input finishes the sweep within this, ms. */
export const GUST_SKIP_MS = 200;

// ---------------------------------------------------------------------------------------------
// 3.1 The hose and the splash
// ---------------------------------------------------------------------------------------------

/** Water runs on this long after a finger lifts, ms. */
export const HOSE_LINGER_MS = 250;
/** The least time between two splashes, ms. */
export const SPLASH_GAP_MS = 250;
/** A splash's blot against the brush's radius (times). */
export const SPLASH_SCALE = 1.8;
/** Seconds of water a splash is worth (mashing is 1.6 times a stream, no more). */
export const SPLASH_SOAK_S = 0.15;

// ---------------------------------------------------------------------------------------------
// 3.1 The colour layer (wash/)
// ---------------------------------------------------------------------------------------------

/** The colour layer's memory grid: one cell is this many px square. */
export const WASH_CELL_PX = 24;
/** Radius of colour a landing leaves with the starter blaster, px. */
export const BRUSH_BASE_PX = 38;
/** Added to the brush's scale per ladder rung (0.10 = +10% a rung). */
export const BRUSH_PER_RUNG = 0.1;
/** The brush never grows past this multiple of `BRUSH_BASE_PX`. */
export const BRUSH_MAX_SCALE = 2.2;
/** A jet held still starts to bleed (spread its patch) after this long, ms. */
export const BLEED_AFTER_MS = 300;
/** The bleed reaches its widest after this long, ms. */
export const BLEED_FULL_MS = 2500;
/** The widest a held patch spreads, as a multiple of the brush. */
export const BLEED_MAX_SCALE = 2.2;
/** A jet counts as held still while it stays within this many px. */
export const BLEED_STILL_PX = 30;
/** Colour left for good round a musician who is back, in the musician's radii. */
export const BACK_BLOOM_RADII = 2.6;
/** That bloom spreads over this long, ms. */
export const BACK_BLOOM_MS = 700;
/** Padlock two clears this top share of the picture (the sky). */
export const SKY_FLOOD_SHARE = 0.4;
/** Any flood (the sky, the chorus's whole picture) takes this long, ms. */
export const FLOOD_MS = 1400;

// ---------------------------------------------------------------------------------------------
// 3.1 The cast (cast/)
// ---------------------------------------------------------------------------------------------

/** Musicians in each place by its index on the journey (0 is the Garden); never above the world's full band. */
export const MUSICIANS_BY_PLACE: readonly number[] = [8, 10, 12, 12, 14, 14, 16, 16, 18];
/** Musicians in every place after the table. */
export const MUSICIANS_LATER = 18;
/** Seconds of water at soak power 1 that bring a musician of each size back. */
export const SOAK_S: Readonly<Record<CastSize, number>> = { small: 5, medium: 7.5, large: 10 };
/** Water within this many of a musician's radii counts toward its soak. */
export const SOAK_REACH = 1.15;
/** ...and, until the first musician of a place is back, this many (wave 3: a jet within about two body-radii counts). */
export const SOAK_REACH_FIRST = 2;
/** Fresh colour painted anywhere feeds the glowing musician: soak added per newly coloured grid cell (a 24 px square). */
export const FEED_SOAK_PER_CELL = 0.0012;
/** ...but painting alone never takes a musician past this share of its need; the rest is water on the musician. */
export const FEED_CAP_SHARE = 0.45;
/** Each place along the journey asks this share more water (0.08 = +8% a place). */
export const SOAK_PLACE_STEP = 0.08;
/** ...up to this multiple of the Garden's. */
export const SOAK_PLACE_CAP = 1.8;
/** A blaster's soak power rises this much per ladder rung (power 1 at the starter). */
export const POWER_PER_RUNG = 0.15;
/** Soak power never passes this. */
export const POWER_CAP = 3.5;
/** The return: a squash (ms), a pop to this scale, then a settle (ms). */
export const BACK_POP = { squashMs: 120, pop: 1.25, settleMs: 480 } as const;

// ---------------------------------------------------------------------------------------------
// 3.1 Verses and beats (script/)
// ---------------------------------------------------------------------------------------------

/** Musicians back at each of the three padlocks in the Garden. */
export const STAGE_MARKS_FIRST_PLACE: readonly [number, number, number] = [3, 5, 8];
/** The same, as shares of the band, everywhere else (rounded up). */
export const STAGE_MARK_SHARES: readonly [number, number, number] = [0.34, 0.62, 1];
/** Faded musicians on stage at once: before the first is back, in the first place, later. */
export const MAX_FADED_VISIBLE = { opening: 1, firstPlace: 2, later: 3 } as const;
/** The next sketch starts to arrive this soon after a return, ms. */
export const NEXT_FADE_DELAY_MS = 900;
/** ...and fades in over this long, ms. */
export const NEXT_FADE_IN_MS = 1200;
/** The least gap between two queued beats, ms. */
export const BEAT_GAP_MS = 900;
/** After a padlock, this long passes before new sketches, ms. */
export const BREATH_MS = 2500;
/** A padlock beat (spark, pop, the bandleader's hop), ms. */
export const PADLOCK_BEAT_MS = 1500;

// ---------------------------------------------------------------------------------------------
// 3.1 Gifts (gifts/)
// ---------------------------------------------------------------------------------------------

/** Seconds of water that open the wrapped box. */
export const GIFT_OPEN_S = 0.6;
/** Left alone this long, the box opens itself, ms. */
export const GIFT_WAIT_MS = 6000;
/** The new blaster's card closes by itself after this long, ms. */
export const GIFT_REVEAL_MS = 1800;
/** A press closes the card only from this long after it opened, ms. */
export const GIFT_PRESS_CLOSES_FROM_MS = 600;

// ---------------------------------------------------------------------------------------------
// 3.1 The bandleader (leader/)
// ---------------------------------------------------------------------------------------------

/** Seconds of water that bring the bandleader back once the cage is open. */
export const LEADER_SOAK_S = 4;
/** The bandleader's leap to the middle, ms. */
export const LEADER_LEAP_MS = 1200;

// ---------------------------------------------------------------------------------------------
// 3.1 The bus (travel/)
// ---------------------------------------------------------------------------------------------

/** When the bus arrives: once verse three's first musician is back (about a minute before the bandleader is free). */
export const BUS_ARRIVES = 'verseThreeFirstBack' as const;
/** The bus driving in, ms. */
export const BUS_ARRIVE_MS = 1200;
/** The bus driving off, ms. */
export const BUS_LEAVE_MS = 900;
/** The paper-coloured wipe between places, ms. */
export const WIPE_MS = 350;
/** The bus's door opens no sooner than this after the bandleader's leap, ms. */
export const CHORUS_MIN_MS = 4000;
/** ...and it leaves by itself this long after its door opens, ms. */
export const BUS_WAIT_MS = 8000;
/** From the bus leaving to the next place's first playable frame (art ready), ms. */
export const HANDOVER_BUDGET_MS = 2500;

// ---------------------------------------------------------------------------------------------
// 3.1 Guidance (guide/)
// ---------------------------------------------------------------------------------------------

/** The one glow on the suggested next thing: a breath of this scale, this long a cycle. */
export const NEXT_PULSE = { scale: 0.04, periodMs: 1400 } as const;
/** With no soak gained anywhere this long, the hand shows, ms. */
export const HINT_AFTER_MS = 4000;
/** In the first minute, a pointer that has not moved this long sends the glove to the ring, ms. */
export const STILL_HAND_MS = 3000;
/** ...the first minute is this long from when play opens, ms. */
export const STILL_HAND_WINDOW_MS = 60000;
/** The pointer counts as still while it stays within this many px. */
export const STILL_POINTER_PX = 14;
/** Still this long (in the first minute) and the glowing musician gives a small call, ms. */
export const CALL_AFTER_MS = 10000;
/** From the second place on, the glove is already travelling to the ring for this long after the place opens, ms. */
export const OPEN_HAND_MS = 8000;
/** The glove's glide from the pointer to the ring, ms. */
export const HAND_TRAVEL_MS = 750;
/** One loop of the hand's three scrubs, ms. */
export const HAND_LOOP_MS = 1600;
/** The hand rests this long between loops, ms. */
export const HAND_REST_MS = 2400;
/** The mouse picture (desktop) shows this long at a time, ms. */
export const CLICK_HINT_MS = 8000;
/** ...and at most this many times. */
export const CLICK_HINT_SHOWINGS = 3;
/** After this long of stillness the bandleader sniffles once, ms. */
export const NUDGE_AFTER_MS = 15000;

// ---------------------------------------------------------------------------------------------
// 3.1 Screen
// ---------------------------------------------------------------------------------------------

/** Arrow keys and WASD steer the aim at this many px a second (design px) when no pointer has moved. */
export const KEY_AIM_PX_PER_S = 520;

/** The rig's size on an upright phone, used only if seats would otherwise fall under 96 px across. */
export const RIG_UPRIGHT_SCALE = 0.85;

// ---------------------------------------------------------------------------------------------
// 3.2 Twists (twists/)
// ---------------------------------------------------------------------------------------------

/** Creatures come from this verse (1-based: verse two). */
export const CREATURE_FROM_STAGE = 2;
/** A verse's creature appears this long after the verse opens, ms. */
export const CREATURE_DELAY_MS = 6000;
/** Seconds of water that colour a creature in. */
export const CREATURE_SOAK_S = 2.5;
/** A place's new idea is in view in its first five seconds. */
export const TWIST_SHOWN_AT_OPEN = true;
/** Small Dry-lings begin at this place index (1: the Kitchen). */
export const DRY_FROM_PLACE = 1;
/** Return visits by a small Dry-ling in each verse, after the one that opens the place. */
export const DRY_VISITS_BY_STAGE: readonly [number, number, number] = [0, 1, 1];
/** A return visit comes this long after its verse's first return, ms. */
export const DRY_AFTER_BACK_MS = 5000;
/** No return visit this soon after a place opens, ms. */
export const DRY_QUIET_START_MS = 20000;
/** A Dry-ling drains one musician toward `DRY_FLOOR` over this long, ms. */
export const DRY_FADE_MS = 6000;
/** ...never below this soak. */
export const DRY_FLOOR = 0.3;
/** Seconds of water that send a small Dry-ling off. */
export const DRY_SHOO_S = 1.5;
/** Sir Blowdry guards the open cage from this place index (2: the Workshop). */
export const BOSS_FROM_PLACE = 2;
/** Seconds of water that send Sir Blowdry off at his first place. */
export const BOSS_SOAK_S = 4;
/** ...rising this much each place after... */
export const BOSS_SOAK_STEP = 0.3;
/** ...to at most this. */
export const BOSS_SOAK_CAP = 8;
/** Sir Blowdry drifts to a new spot this often, ms. */
export const BOSS_MOVE_MS = 2500;

// ---------------------------------------------------------------------------------------------
// 3.2 Calm (calm/)
// ---------------------------------------------------------------------------------------------

/** At most this many attention effects at once (glow, hand, pop and the like, counted together). */
export const MAX_ATTENTION_FX = 3;
/** The largest camera shake, px; only at a padlock and the cage. */
export const SHAKE_MAX_PX = 4;
/** The brightest full-screen flash (alpha); only at a padlock and the cage. */
export const FLASH_MAX_ALPHA = 0.35;
/** The longest hit-stop, ms; only at a padlock and the cage. */
export const HIT_STOP_MAX_MS = 120;
/** The least gap between two accents of sound, ms. */
export const ACCENT_MIN_GAP_MS = 600;
/** Drawn notes per musician per bar. */
export const NOTES_PER_MUSICIAN_PER_BAR = 1;
/** A splash this close to a beat (ms) leaves a blot `ON_BEAT_SCALE` times as wide (optional; lane 13). */
export const ON_BEAT_WINDOW_MS = 90;
export const ON_BEAT_SCALE = 1.3;

// ---------------------------------------------------------------------------------------------
// The scene's layers (lead contract): every lane draws at its own depth, so nobody fights.
// ---------------------------------------------------------------------------------------------

/** Depths, back to front. The backdrop is drawn by `drawWorldBackground` beneath all of these. */
export const RESTORE_DEPTH = {
  /** The pencil layer over the backdrop (wash/). */
  wash: 2,
  /** Creatures on the picture (twists/). */
  creatures: 4,
  /** The musicians (cast/). */
  cast: 6,
  /** The bandleader's cage and the blaster's stand (leader/, gifts/). */
  leader: 8,
  /** Dry-lings and Sir Blowdry (twists/). */
  dryling: 10,
  /** The wrapped box (gifts/). */
  gift: 12,
  /** The bus (travel/). */
  bus: 14,
  /** The water's stream (hose/). */
  jet: 20,
  /** Splashes and landings (hose/, calm/). */
  splash: 21,
  /** The barrel rig (fixed by `BarrelRig`). */
  rig: 40,
  /** The glow, the hand and the mouse picture (guide/). */
  guide: 50,
  /** The new blaster's card (gifts/). */
  card: 60,
  /** The gust and the wipe between places (opening/, travel/). */
  cover: 70,
} as const;

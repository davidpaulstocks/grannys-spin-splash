/** The Garden's scarecrow boss, drawn to match the painted storybook (docs/GARDEN_BOSSLOOK_2026-12-29.md): every number of what sets him apart from the small creatures. */

/** The kill switch (and `?bosslook=0` where test links work): false brings back the first model, the plain wash, the thin Ink and the creatures' own sway. */
export const BOSSLOOK_ON = true;

export const BOSSLOOK = {
  /** His Ink line is this many times the creatures' (he is three to five times as tall as they are). */
  ink: 1.55,
  /** He sways like a body on a post: a slower, wider nod, lean and rise than the small ones (radians; a share of his height). */
  idle: { nod: 0.035, sway: 0.075, rise: 0.012 },
  /** A hit makes him rock about the post: radians at a full hit, and how many rocks a second; the hit's own fall damps it. */
  jolt: { roll: 0.13, hz: 5.5 },
  /** The model that stands in for him: the smooth one, or the first one when the switch is off. */
  model: 'crow_bar',
  legacy: 'crow_bar_v1',
} as const;

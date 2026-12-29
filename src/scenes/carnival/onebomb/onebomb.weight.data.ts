/** The weight of a throw and where it comes down (docs/GARDEN_ONEBOMB_2026-12-29.md): the owner asked for "the catapult feeling" and an impact "at the correct depth where the creature is". */

/** It leaves this much faster than its own mean pace and comes down as much slower, as a thing thrown away from the eye does; the flight takes as long. */
export const PACE = 0.34;

/** The camera leans in as the band lets go: this much closer at a full pull (a tap `tap` of it), over `ms`. The launcher jolts back `recoilPx` over the same time. */
export const PUSH = { zoom: 0.014, tap: 0.5, ms: 130, recoilPx: 9 } as const;

/** The hold on a hit, ms (never on a miss; a phone has it too, as one bomb hits one thing). */
export const HOLD_MS = 50;

/** The creatures' shadows on the lawn, each on its own row: half their width (shares of the creature), darkness, how flat; under everything that stands. */
export const ROW_SHADOW = { half: 0.36, alpha: 0.34, flat: 0.32, depth: 5.8, max: 14 } as const;
/** A splash's puddle lies on the lawn, under everything that stands. */
export const PUDDLE_DEPTH = 5.95;
/** What lies on the lawn behind a bush or the tree shows through it only this much. */
export const VEIL = 0.35;

/** The landing's thump: near is higher and louder, far lower and softer; a miss is a little less. Pitch against the fence's own thump. */
export const THUMP = { near: 1.7, far: 1, nearGain: 0.62, farGain: 0.36, miss: 0.6 } as const;
/** The release: a soft low knock under the twang, and the whoosh's pitch from the lightest pull to the fullest. */
export const RELEASE = { knock: 0.28, knockPitch: 1.5, whooshLo: 0.75, whooshHi: 1.25 } as const;

/** It touches its creature only in this last stretch of its way, px: when its shadow is under it, not before. */
export const ONE_LIVE_PX = 14;

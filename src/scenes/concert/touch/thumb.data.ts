/** Every number of the one-thumb phone control (experiment `control`, arm B): the drag itself fires, there is no FIRE button. */

/** Contact time builds pressure: one press of it for every this many ms the finger stays down (A uses 240 for a held trigger). */
export const THUMB_HOLD_PRESS_MS = 200;
/** Aim newly landing on a different instrument while flowing is a press, at most this often, ms (TapBlast itself waits 110 ms). */
export const THUMB_ENTER_GAP_MS = 220;
/** The same instrument is not a new landing again until the aim has been off it this long, ms. */
export const THUMB_REENTER_MS = 400;
/** One round of the one-thumb coach, ms: rest at the gun, drag out, hold, drag back (no FIRE step). */
export const THUMB_COACH_BEATS = { rest: 500, out: 900, hold: 700, back: 800 } as const;

/** How the aim behaves after the thumb lifts (experiment `return`, test link `?arm=return:none|half|full`): stay, go halfway back to the rest point, or all the way. */
export const RETURN_MODES = ['none', 'half', 'full'] as const;
export type ReturnMode = (typeof RETURN_MODES)[number];
/** The mode every player has unless a test link says otherwise. */
export const RETURN_DEFAULT: ReturnMode = 'half';
/** What share of the way to the rest point each mode travels. */
export const RETURN_SHARE: Readonly<Record<ReturnMode, number>> = { none: 0, half: 0.5, full: 1 };
/** The aim eases back over this long, ms (after any squirt a tap started has finished). */
export const RETURN_MS = 450;

/** The rubber-band stick's spring-back on lift: under-damped, one visible overshoot, settled (and snapped to rest) in SPRING_BACK.ms. */
export const SPRING_BACK = { zeta: 0.45, omega: 30, ms: 280 } as const;
/** The rubber-band stick under the gun: the ring, the knob, the farthest the knob travels from the centre, how far it goes per px the thumb moves, and the band's thickness. */
export const STICK_LOOK = { ring: 58, knob: 22, travel: 54, gain: 0.55, band: 7 } as const;
/** Ring and knob alphas: resting and held. */
export const STICK_ALPHA = { rest: 0.4, held: 0.95 } as const;
/** The band thins and fades away this fast when the thumb lifts (it snaps), ms. */
export const BAND_SNAP_MS = 70;
/** The stick sits just under the grip, px (the arrows flash around it). */
export const STICK_DEPTH = 242;

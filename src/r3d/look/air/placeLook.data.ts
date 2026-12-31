/**
 * The grade and air of every place (docs/V1_LOOK_2026-12-30.md): one row each, so all 25 worlds are graded like the Garden, not only the Garden.
 * `warm` tints the lights and `cool` the shadows (a stage's shader reads them as they are; a painted backdrop is multiplied by them, scaled to at most 1);
 * `glows` are soft additive lights on the painting where a lamp, sun, window or screen already is (x, y shares of the view; r a share of its width).
 * Nothing here is a gameplay number. The kill switch is `look/air/lookSwitch.ts`.
 */

export type Rgb = readonly [number, number, number];

export interface Glow {
  readonly x: number;
  readonly y: number;
  /** Radius, a share of the view's width. */
  readonly r: number;
  readonly rgb: Rgb;
  readonly a: number;
  /** Breath: how much the light swells and fades (0 none), and its pace (Hz). */
  readonly pulse?: number;
  readonly hz?: number;
}

export interface PlaceLook {
  readonly sat: number;
  readonly warm: Rgb;
  readonly cool: Rgb;
  /** The corners' darkness (0 to 1). */
  readonly vig: number;
  /** The tint the picture has taken by the boss (a multiplier at most 1; the start is untouched). */
  readonly drift: Rgb;
  readonly glows: readonly Glow[];
}

const G = (x: number, y: number, r: number, rgb: Rgb, a: number, pulse = 0.12, hz = 0.35): Glow => ({ x, y, r, rgb, a, pulse, hz });
const SUN: Rgb = [1, 0.8, 0.45];
const LAMP: Rgb = [1, 0.74, 0.38];
const COOL: Rgb = [0.55, 0.8, 1];

/** The places whose stage already carries its own grade and sky (`GRADE`, `SKY_BANDS` in `air.data.ts` and the Funfair's overlay); their rows here are the painted fallback and the drift. */
export const GLOBAL_GRADE_PLACES: readonly string[] = ['garden', 'funfair'];

export const LOOKS: Readonly<Record<string, PlaceLook>> = {
  garden: { sat: 0.93, warm: [1.05, 1, 0.9], cool: [0.85, 1, 1.05], vig: 0.3, drift: [1, 0.93, 0.82], glows: [G(0.18, 0.1, 0.5, SUN, 0.34, 0.1, 0.22)] },
  kitchen: { sat: 1.08, warm: [1.06, 1, 0.9], cool: [0.9, 0.98, 1.08], vig: 0.26, drift: [1, 0.94, 0.84], glows: [G(0.2, 0.18, 0.45, [1, 0.9, 0.62], 0.3)] },
  workshop: { sat: 1.0, warm: [1.12, 0.98, 0.8], cool: [0.78, 0.92, 1.06], vig: 0.34, drift: [1, 0.92, 0.8], glows: [G(0.5, 0.06, 0.55, LAMP, 0.32), G(0.12, 0.14, 0.2, LAMP, 0.22), G(0.88, 0.14, 0.2, LAMP, 0.22)] },
  toyshop: { sat: 1.12, warm: [1.1, 0.98, 0.88], cool: [0.9, 0.86, 1.1], vig: 0.3, drift: [1, 0.9, 0.86], glows: [G(0.5, 0.1, 0.6, LAMP, 0.3), G(0.1, 0.12, 0.2, [1, 0.8, 0.6], 0.22), G(0.9, 0.12, 0.2, [1, 0.8, 0.6], 0.22)] },
  funfair: { sat: 1, warm: [1.06, 0.98, 0.9], cool: [0.9, 0.84, 1.08], vig: 0.32, drift: [1, 0.9, 0.88], glows: [G(0.5, 0.1, 0.55, [1, 0.85, 0.55], 0.34, 0.2, 0.6)] },
  disco: { sat: 1.12, warm: [1.1, 0.9, 1.14], cool: [0.7, 0.78, 1.14], vig: 0.42, drift: [0.95, 0.85, 1], glows: [G(0.45, 0.05, 0.6, [1, 0.6, 0.95], 0.42, 0.25, 1.1), G(0.2, 0.5, 0.35, [0.5, 0.8, 1], 0.2, 0.3, 0.8), G(0.8, 0.55, 0.35, [1, 0.5, 0.9], 0.2, 0.3, 0.6)] },
  ship: { sat: 1.05, warm: [1.08, 0.98, 0.86], cool: [0.84, 0.95, 1.08], vig: 0.28, drift: [1, 0.92, 0.82], glows: [G(0.8, 0.06, 0.5, SUN, 0.3, 0.1, 0.2)] },
  jungle: { sat: 1.06, warm: [1.05, 1.02, 0.92], cool: [0.8, 0.98, 0.96], vig: 0.4, drift: [0.96, 1, 0.84], glows: [G(0.3, 0.14, 0.5, [1, 0.95, 0.55], 0.36, 0.14, 0.25), G(0.72, 0.1, 0.35, [1, 0.95, 0.6], 0.2)] },
  castle: { sat: 1, warm: [1.06, 0.98, 0.86], cool: [0.8, 0.84, 1.08], vig: 0.4, drift: [0.96, 0.9, 0.9], glows: [G(0.5, 0.4, 0.5, [1, 0.85, 0.55], 0.26, 0.15, 0.4), G(0.08, 0.3, 0.2, LAMP, 0.24, 0.25, 0.9), G(0.92, 0.3, 0.2, LAMP, 0.24, 0.25, 0.8)] },
  beach: { sat: 1.1, warm: [1.06, 1, 0.9], cool: [0.9, 1, 1.1], vig: 0.18, drift: [1, 0.93, 0.8], glows: [G(0.85, 0.05, 0.55, [1, 0.9, 0.6], 0.38, 0.08, 0.2)] },
  saloon: { sat: 1.06, warm: [1.09, 0.97, 0.85], cool: [0.84, 0.86, 1.04], vig: 0.34, drift: [1, 0.86, 0.72], glows: [G(0.18, 0.12, 0.6, [1, 0.78, 0.45], 0.42, 0.08, 0.15)] },
  haunted: { sat: 0.9, warm: [0.96, 0.94, 1.04], cool: [0.62, 0.68, 0.98], vig: 0.52, drift: [0.82, 0.84, 1], glows: [G(0.2, 0.34, 0.22, LAMP, 0.3, 0.4, 2.2), G(0.8, 0.3, 0.2, [0.6, 1, 0.8], 0.16, 0.4, 1.3)] },
  sea: { sat: 1.1, warm: [0.98, 1.06, 1], cool: [0.6, 0.84, 1.08], vig: 0.36, drift: [0.78, 0.9, 1], glows: [G(0.45, 0.02, 0.7, [0.7, 0.95, 1], 0.46, 0.18, 0.3), G(0.7, 0.4, 0.2, [0.7, 1, 0.9], 0.14, 0.3, 0.7)] },
  dino: { sat: 1.06, warm: [1.1, 0.98, 0.8], cool: [0.84, 0.94, 1], vig: 0.3, drift: [1, 0.9, 0.78], glows: [G(0.8, 0.14, 0.5, [1, 0.82, 0.5], 0.34, 0.1, 0.2)] },
  space: { sat: 1.08, warm: [0.96, 0.98, 1.12], cool: [0.62, 0.74, 1.14], vig: 0.46, drift: [0.8, 0.82, 1], glows: [G(0.17, 0.15, 0.2, COOL, 0.26, 0.2, 0.4), G(0.5, 0.15, 0.2, COOL, 0.24, 0.2, 0.5), G(0.82, 0.15, 0.2, [0.8, 0.7, 1], 0.26, 0.2, 0.45)] },
  stadium: { sat: 1.06, warm: [1.06, 1, 0.92], cool: [0.8, 0.86, 1.1], vig: 0.34, drift: [0.9, 0.9, 1], glows: [G(0.1, 0.05, 0.4, [1, 0.98, 0.9], 0.46, 0.06, 0.4), G(0.9, 0.05, 0.4, [1, 0.98, 0.9], 0.46, 0.06, 0.35)] },
  antarctica: { sat: 1.04, warm: [0.96, 1, 1.08], cool: [0.7, 0.86, 1.14], vig: 0.34, drift: [0.82, 0.94, 1], glows: [G(0.35, 0.1, 0.6, [0.4, 1, 0.65], 0.4, 0.3, 0.2), G(0.75, 0.12, 0.4, [0.7, 0.6, 1], 0.26, 0.3, 0.17)] },
  desert: { sat: 1.08, warm: [1.07, 0.97, 0.9], cool: [0.9, 0.8, 1], vig: 0.3, drift: [1, 0.84, 0.76], glows: [G(0.5, 0.08, 0.6, [1, 0.78, 0.5], 0.4, 0.08, 0.15)] },
  speedboat: { sat: 1.12, warm: [1.04, 1, 0.92], cool: [0.84, 0.96, 1.1], vig: 0.2, drift: [1, 0.92, 0.84], glows: [G(0.18, 0.04, 0.5, [1, 0.95, 0.75], 0.34, 0.08, 0.25)] },
  office: { sat: 1, warm: [1.02, 1, 0.96], cool: [0.88, 0.94, 1.08], vig: 0.24, drift: [0.94, 0.94, 1], glows: [G(0.7, 0.04, 0.45, [1, 1, 0.95], 0.3, 0.05, 0.5), G(0.3, 0.04, 0.4, [1, 1, 0.95], 0.26, 0.05, 0.4)] },
  cricket: { sat: 1.1, warm: [1.06, 1.02, 0.88], cool: [0.84, 1, 0.98], vig: 0.24, drift: [1, 0.94, 0.8], glows: [G(0.82, 0.05, 0.5, SUN, 0.32, 0.08, 0.2)] },
  bowling: { sat: 1.12, warm: [1.08, 0.92, 1.1], cool: [0.72, 0.78, 1.14], vig: 0.4, drift: [0.92, 0.86, 1], glows: [G(0.5, 0.45, 0.5, [1, 0.7, 0.95], 0.22, 0.3, 0.8), G(0.12, 0.2, 0.2, [0.6, 0.9, 1], 0.2, 0.3, 0.6), G(0.88, 0.2, 0.2, [1, 0.6, 0.9], 0.2, 0.3, 0.7)] },
  car: { sat: 1.06, warm: [1.08, 0.98, 0.86], cool: [0.8, 0.88, 1.1], vig: 0.4, drift: [1, 0.86, 0.78], glows: [G(0.5, 0.3, 0.6, [1, 0.88, 0.6], 0.32, 0.1, 0.18)] },
  train: { sat: 1.04, warm: [1.12, 0.98, 0.82], cool: [0.82, 0.86, 1.04], vig: 0.38, drift: [1, 0.88, 0.76], glows: [G(0.5, 0.06, 0.55, LAMP, 0.3, 0.1, 0.5), G(0.1, 0.3, 0.25, [1, 0.92, 0.7], 0.2)] },
  mountains: { sat: 1.08, warm: [1.02, 1.02, 0.94], cool: [0.84, 0.94, 1.12], vig: 0.26, drift: [0.96, 0.92, 0.9], glows: [G(0.82, 0.04, 0.5, [1, 0.95, 0.8], 0.34, 0.08, 0.2)] },
};

/** A place with no row of its own takes the Garden's. */
export const lookOf = (place: string): PlaceLook => LOOKS[place] ?? (LOOKS.garden as PlaceLook);

/** The drift: how fast the grade follows the wave (per second) and how strongly it shows (1 is the row's own end tint). */
export const DRIFT = { follow: 0.8, strength: 1 } as const;

/** A painted backdrop takes the row harder than a stage does (a multiply can only darken): the corners' gain and the lights' gain. */
export const FLAT = { vigGain: 1.35, glowGain: 1.3 } as const;

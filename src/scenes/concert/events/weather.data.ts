/** Numbers for the weather fronts and the one-big-event-at-a-time scheduler. */

/** The kinds of front. */
export type WeatherKind = 'rain' | 'rainbow' | 'heatwave' | 'goldenHour';

/** Every big event the scheduler tracks: fronts, the golden gramophone and a guest star. */
export type BigEventKind = WeatherKind | 'gramophone' | 'guestStar';

/** Seconds of play in a player's first town before the first front, always rain. */
export const FIRST_FRONT_S = 50;
/** The gap between one front's start and the next: shortest, in seconds. */
export const FRONT_GAP_MIN_S = 80;
/** The gap between one front's start and the next: longest, in seconds. */
export const FRONT_GAP_MAX_S = 110;
/** Big events start at least this many milliseconds apart. */
export const BIG_EVENT_SPACING_MS = 20_000;

/** How long each front lasts, in milliseconds. */
export const FRONT_LENGTH_MS: Readonly<Record<WeatherKind, number>> = {
  rain: 18_000,
  rainbow: 12_000,
  heatwave: 15_000,
  goldenHour: 10_000,
};

/** When a front may come and how likely it is when it may. Rain is the remainder. */
export interface FrontRule {
  /** First place index (the Garden is 0) where it can come. */
  readonly fromPlace: number;
  /** Total play time needed before it can come, in ms. */
  readonly afterPlayMs: number;
  /** Chance it is the kind chosen when allowed (0 to 1). */
  readonly chance: number;
}

/** The rare fronts; rain is what is left when none of them is chosen. */
export const RARE_FRONTS: Readonly<Record<Exclude<WeatherKind, 'rain'>, FrontRule>> = {
  rainbow: { fromPlace: 0, afterPlayMs: 180_000, chance: 0.15 },
  heatwave: { fromPlace: 1, afterPlayMs: 0, chance: 0.2 },
  goldenHour: { fromPlace: 2, afterPlayMs: 0, chance: 0.05 },
};

/** Order the rare fronts are rolled in (one roll each). */
export const RARE_FRONT_ORDER: readonly Exclude<WeatherKind, 'rain'>[] = [
  'goldenHour',
  'heatwave',
  'rainbow',
];

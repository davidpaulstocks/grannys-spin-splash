/** Pure weather rules: which front comes next and when. The random source is injected. */

import {
  FIRST_FRONT_S,
  FRONT_GAP_MAX_S,
  FRONT_GAP_MIN_S,
  RARE_FRONTS,
  RARE_FRONT_ORDER,
  type WeatherKind,
} from './weather.data';

/** What the rules need to know to choose a front. */
export interface FrontContext {
  /** The place's index on the journey (the Garden is 0). */
  readonly placeIndex: number;
  /** Total milliseconds the player has played this session. */
  readonly playMs: number;
  /** This is the player's very first front (first town, first session). */
  readonly first: boolean;
  /** A thief, Dry-ling or Sir Blowdry is on stage, so no heatwave. */
  readonly menaceOut: boolean;
}

/** Random source returning [0, 1). */
export type Rng = () => number;

/** Milliseconds of play at which the first front comes. */
export function firstFrontMs(): number {
  return FIRST_FRONT_S * 1000;
}

/** A gap in milliseconds from one front's start to the next, 80 to 110 s. */
export function nextFrontGapMs(rng: Rng): number {
  const span = FRONT_GAP_MAX_S - FRONT_GAP_MIN_S;
  return Math.round((FRONT_GAP_MIN_S + rng() * span) * 1000);
}

/** Which kinds may come under this context (rain always can). */
export function allowedKinds(ctx: FrontContext): WeatherKind[] {
  const kinds: WeatherKind[] = ['rain'];
  for (const kind of RARE_FRONT_ORDER) {
    const rule = RARE_FRONTS[kind];
    if (ctx.placeIndex < rule.fromPlace || ctx.playMs < rule.afterPlayMs) continue;
    if (kind === 'heatwave' && ctx.menaceOut) continue;
    kinds.push(kind);
  }
  return kinds;
}

/** Choose the next front: the first is always rain, then each allowed rare kind is rolled in turn. */
export function pickFront(ctx: FrontContext, rng: Rng): WeatherKind {
  if (ctx.first) return 'rain';
  const allowed = allowedKinds(ctx);
  for (const kind of RARE_FRONT_ORDER) {
    if (!allowed.includes(kind)) continue;
    if (rng() < RARE_FRONTS[kind as Exclude<WeatherKind, 'rain'>].chance) return kind;
  }
  return 'rain';
}

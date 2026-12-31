/**
 * Flight you can see (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.4, item E4): each payload
 * has a flight time, not a speed, so a shot takes the same time on a phone and on a desktop and a lob
 * has time to rise and fall. Read only with the `pay` arm on; today's speeds stand otherwise.
 */

import { BOLT_SPEED } from '../../carnival.data';
import type { LauncherId } from '../launcher.types';

/** One payload's flight: its time, its lob as a share of the distance and the lob's cap, px. */
export interface FlightRow {
  readonly ms: number;
  readonly arc: number;
  readonly arcMaxPx: number;
  /** Its own speed floor, px/s, when the shared one would cut its flight short (the mega's hang). */
  readonly floorPxS?: number;
}

/**
 * The table of section 3.4. The first three a player meets (bomb, rapid, triple) stay at 260 ms or
 * less; a roller's time and lob are its throw to the first third, a short bowl, so its lob is a larger
 * share of that (its roll is `ROLLER.speedPxS`). The caps let
 * every lob show in full over any throw up to 1000 px (the mega's up to its 0.22 share).
 */
const SLOW_FLIGHT_BY_PAYLOAD: Readonly<Record<LauncherId, FlightRow>> = {
  piercer: { ms: 170, arc: 0, arcMaxPx: 0 },
  rapid: { ms: 200, arc: 0.03, arcMaxPx: 30 },
  bomb: { ms: 240, arc: 0.045, arcMaxPx: 45 },
  roller: { ms: 240, arc: 0.15, arcMaxPx: 60 },
  triple: { ms: 260, arc: 0.04, arcMaxPx: 40 },
  bouncer: { ms: 290, arc: 0.04, arcMaxPx: 40 },
  puddle: { ms: 310, arc: 0.065, arcMaxPx: 65 },
  cluster: { ms: 360, arc: 0.06, arcMaxPx: 60 },
  wide: { ms: 420, arc: 0.075, arcMaxPx: 75 },
  volley: { ms: 420, arc: 0.075, arcMaxPx: 75 },
  lobber: { ms: 480, arc: 0.09, arcMaxPx: 90 },
  // The mega's hang is its whole point: its floor is half the shared one, so a 1280x720 screen's short
  // throws (200 to 500 px, a 0.3 to 0.7 s flight at 700 px/s) still hang 0.6 to 0.85 s.
  mega: { ms: 850, arc: 0.19, arcMaxPx: 220, floorPxS: 350 },
  // Phase 2: darts fly flat and quick (they home); a geyser's and a sticky's lob is a puddle's; a
  // boomerang's row is half its loop (out to the aimed spot), flown flat by its path (`boomerang.ts`).
  seeker: { ms: 280, arc: 0, arcMaxPx: 0 },
  geyser: { ms: 310, arc: 0.065, arcMaxPx: 65 },
  sticky: { ms: 320, arc: 0.065, arcMaxPx: 65 },
  boomerang: { ms: 450, arc: 0, arcMaxPx: 0 },
  // The last launcher's volley of small clusters flies as the volley does.
  macaron: { ms: 420, arc: 0.075, arcMaxPx: 75 },
  // Phase 3: a rain cloud's, a freeze's and a vortex's shots are lobs; a wave's is the wide's; a
  // pinball flies flat at its own speed (`PINBALL.speedPxS`, its row only nominal); a bola nearly flat.
  rain: { ms: 320, arc: 0.065, arcMaxPx: 65 },
  pinball: { ms: 300, arc: 0, arcMaxPx: 0 },
  wave: { ms: 420, arc: 0.075, arcMaxPx: 75 },
  bola: { ms: 240, arc: 0.02, arcMaxPx: 20 },
  freeze: { ms: 320, arc: 0.065, arcMaxPx: 65 },
  vortex: { ms: 380, arc: 0.07, arcMaxPx: 70 },
};

/**
 * The kill switch for the quicker lobs (the owner: Splash Jr's big lobbed ball "takes so long to travel
 * through the air" and is "a little bit dissatisfying"). True: the slow lobbed payloads fly in the times
 * of `QUICK_FLIGHT_MS` and a roller rolls at `ROLLER_QUICK_SPEED_PX_S`. False: the table above, as it was.
 */
export const QUICK_LOBS_ON = true;

/** Longest a shot may take to a landing up to `FLIGHT_CHECK_PX` away with the quicker lobs on, ms (the unit test holds every blaster to it). */
export const MAX_FLIGHT_MS = 800;
/** The standard distances the cap is checked at, px (a close, a mid-field and a far throw). */
export const FLIGHT_CHECK_PX = [300, 500, 700] as const;
/** A roller's roll speed with the quicker lobs on, px/s (it was 700). */
export const ROLLER_QUICK_SPEED_PX_S = 900;

/**
 * The slow payloads' new rows: ms, with the lob (arc) untouched so a lob still reads as a lob. The
 * bouncer is Splash Jr's (and a dozen others'); the mega keeps a long hang, but a 0.6 s one.
 */
const QUICK_FLIGHT_MS: Readonly<Partial<Record<LauncherId, number>>> = {
  bouncer: 240,
  lobber: 400,
  wide: 400,
  volley: 400,
  wave: 400,
  macaron: 400,
  mega: 600,
};

function quicken(): Record<LauncherId, FlightRow> {
  const out = { ...SLOW_FLIGHT_BY_PAYLOAD } as Record<LauncherId, FlightRow>;
  for (const [id, ms] of Object.entries(QUICK_FLIGHT_MS)) {
    const row = out[id as LauncherId];
    out[id as LauncherId] = {
      ...row,
      ms: ms as number,
    };
  }
  return out;
}

/** The flight table in use: the quicker lobs, or the old times when `QUICK_LOBS_ON` is off. */
export const FLIGHT_BY_PAYLOAD: Readonly<Record<LauncherId, FlightRow>> = QUICK_LOBS_ON
  ? quicken()
  : SLOW_FLIGHT_BY_PAYLOAD;

/**
 * A bolt's speed is its distance over its flight time, never under `floorPxS` (a short lob does not
 * crawl) and never over `capPxS`, today's top speed (the piercer's 1.6 times `BOLT_SPEED`).
 */
export const FLIGHT_SPEED = {
  floorPxS: 700,
  capPxS: BOLT_SPEED * 1.6,
} as const;

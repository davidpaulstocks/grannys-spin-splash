/**
 * The Colour-In Tour's model players (pure; lane 14, docs/FINAL_STRATEGY.md section 3.3). A quick,
 * relaxed, slow or mashing player walks places 1 to 4 through the real `StageDirector` and the
 * real constants (`restoreSimPlace.ts`); this file joins the places end to end and reads the marks
 * the specification names, in seconds from the first input.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { BEAT_GAP_MS, GUST_SKIP_MS } from './restore.data';
import { fullBandOf, musiciansFor } from './restoreState';
import {
  SIM_BEAT_WINDOW_S,
  SIM_FLIGHT_S,
  SIM_PLACES,
  SIM_PLAYERS,
  SIM_QUIET_WINDOW_S,
  type SimPlayer,
} from './restoreSim.data';
import type { CastSize } from './restore.types';
import type { PlaceSimResult, SimEventKind } from './restoreSim.types';
import { simulatePlace } from './restoreSimPlace';

/** One place's marks, seconds from the first input. */
export interface PlaceMarks {
  readonly placeId: string;
  readonly musicians: number;
  /** The place's first playable frame. */
  readonly playableS: number;
  readonly firstBackS: number;
  readonly padlockS: readonly number[];
  readonly leaderBackS: number;
  /** The bus leaves: the place is done. */
  readonly doneS: number;
}

export interface SimMarks {
  readonly player: SimPlayer['name'];
  readonly firstColourS: number;
  readonly places: readonly PlaceMarks[];
  /** Beats begun (a return, a fade-in, a padlock, a gift) in the first `SIM_BEAT_WINDOW_S`. */
  readonly beatsInFirst30: number;
  /** The longest stretch with nothing new, over the first `SIM_QUIET_WINDOW_S`. */
  readonly longestQuietS: number;
  /** Pairs of beats that began closer than `BEAT_GAP_MS` (always 0 while the queue is right). */
  readonly closeBeats: number;
  /** Beats that closed a loop with no next want in view. */
  readonly loopBreaks: number;
  readonly finished: boolean;
}

const NEW_THING: ReadonlySet<SimEventKind> = new Set<SimEventKind>([
  'fadeIn',
  'back',
  'padlock',
  'giftOffered',
  'giftOpened',
  'busArrived',
  'cageOpen',
  'leaderBack',
  'chorus',
  'busLeaving',
]);
const BEAT_THINGS: ReadonlySet<SimEventKind> = new Set<SimEventKind>([
  'fadeIn',
  'back',
  'padlock',
  'giftOpened',
]);

/** Plays places 1 to `places` (default `SIM_PLACES`) as `playerName` and reads every mark. `soakTable` replaces `SOAK_S` (a what-if for the lead); `fixedPower` holds soak power fixed. */
export function simulateJourney(
  playerName: SimPlayer['name'],
  places: number = SIM_PLACES,
  soakTable?: Readonly<Record<CastSize, number>>,
  fixedPower?: number,
): SimMarks {
  const player = SIM_PLAYERS[playerName];
  let offsetMs = 0;
  let rungs = 0;
  const marks: PlaceMarks[] = [];
  const newAtS: number[] = [0];
  const beatAtS: number[] = [];
  let closeBeats = 0;
  let loopBreaks = 0;
  let finished = true;
  for (let i = 0; i < places; i++) {
    const place = MAP_PLACES[i];
    if (!place) break;
    const musicians = musiciansFor(i, fullBandOf(place.id));
    const r: PlaceSimResult = simulatePlace({
      placeIndex: i,
      musicians,
      player,
      rungs,
      firstEver: i === 0,
      ...(soakTable ? { soakTable } : {}),
      ...(fixedPower === undefined ? {} : { fixedPower }),
    });
    finished = finished && r.finished;
    rungs = r.rungsAfter;
    const s = (ms: number): number => (offsetMs + ms) / 1000;
    marks.push({
      placeId: place.id,
      musicians,
      playableS: s(0),
      firstBackS: s(r.firstBackMs),
      padlockS: r.padlockMs.map(s),
      leaderBackS: s(r.leaderBackMs),
      doneS: s(r.busLeavesMs),
    });
    for (const e of r.events) {
      if (NEW_THING.has(e.kind)) newAtS.push(s(e.atMs));
      if (BEAT_THINGS.has(e.kind)) beatAtS.push(s(e.atMs));
    }
    newAtS.push(s(r.nextPlayableMs));
    const starts = r.beatStartsMs;
    for (let b = 1; b < starts.length; b++) {
      const prev = starts[b - 1];
      const cur = starts[b];
      if (prev && cur && cur.atMs - prev.atMs < BEAT_GAP_MS) closeBeats++;
    }
    loopBreaks += r.loopChecks.filter((c) => c.want === null).length;
    offsetMs += r.nextPlayableMs;
  }
  return {
    player: playerName,
    firstColourS: GUST_SKIP_MS / 1000 + SIM_FLIGHT_S,
    places: marks,
    beatsInFirst30: beatAtS.filter((t) => t <= SIM_BEAT_WINDOW_S).length,
    longestQuietS: longestGap(newAtS, SIM_QUIET_WINDOW_S),
    closeBeats,
    loopBreaks,
    finished,
  };
}

/** The longest gap between consecutive times up to `windowS` (the window's edge counts as a time). */
export function longestGap(timesS: readonly number[], windowS: number): number {
  const inside = [...timesS].filter((t) => t <= windowS).sort((a, b) => a - b);
  let longest = 0;
  for (let i = 1; i < inside.length; i++)
    longest = Math.max(longest, (inside[i] ?? 0) - (inside[i - 1] ?? 0));
  const last = inside[inside.length - 1] ?? 0;
  const reached = timesS.some((t) => t > windowS);
  return reached ? Math.max(longest, ...[windowS - last].filter((g) => g > 0)) : longest;
}

/**
 * The cold open's pure rules (unit-tested): the villain's warning at the start of a world. He drops in,
 * sneers and threatens, flings the caged singer into its corner and backs away by himself with a look
 * back; his shadow hangs at the edge. He is never beaten here: a splash only makes him flinch and glare.
 */

import { ARC } from '../arc.data';
import type { DramaRow } from '../rig/drama.data';
import {
  AFTER_LANDING,
  FLINCH_MS,
  GLARE_MS,
  OPEN_TIMES,
  WAVES_LEAD_MS,
  type OpenKind,
  type OpenTimes,
} from './coldOpen.data';

export type OpenBeat = 'arrive' | 'menace' | 'fling' | 'retreat' | 'linger' | 'done';
/** Which of his painted pictures shows: the sneer, the threat (his attack wind-up, or his laugh) or soaked. */
export type OpenLook = 'idle' | 'menace' | 'hurt';

/** What the warning knows. */
export interface OpenState {
  readonly kind: OpenKind;
  readonly times: OpenTimes;
  /** Ms on the warning's own clock (a hurried one jumps from his landing to the fling). */
  ms: number;
  /** A tap or a shot came before the fling: the sneer and the threat are skipped. */
  hurried: boolean;
  /** Ms left of the flinch after a splash, and of the glare that follows it. */
  flinchMs: number;
  glareMs: number;
  /** Times he has been splashed. */
  hits: number;
  /** The caged singer's close-up between his fling and the corner (`purpose/`), ms: the corner cage, the slam and the first wave wait this much longer. */
  readonly cageDelayMs: number;
}

/** Which warning a world gets: the first world's in full, a later world's short, one already seen this session shorter still. */
export function openKind(worldIndex: number, seenThisSession: boolean): OpenKind {
  if (seenThisSession) return 'repeat';
  return worldIndex <= 0 ? 'full' : 'short';
}

export function newOpen(kind: OpenKind = 'full', cageDelayMs = 0): OpenState {
  return {
    kind,
    times: OPEN_TIMES[kind],
    ms: 0,
    hurried: false,
    flinchMs: 0,
    glareMs: 0,
    hits: 0,
    cageDelayMs,
  };
}

/** When each beat after the arrival begins, ms on the warning's clock. */
export function beatStarts(t: OpenTimes): {
  menace: number;
  fling: number;
  retreat: number;
  linger: number;
  done: number;
} {
  const menace = t.arriveMs;
  const fling = menace + t.menaceMs;
  const retreat = fling + t.flingMs;
  const linger = retreat + t.retreatMs;
  return { menace, fling, retreat, linger, done: linger + t.lingerMs };
}

/** How long he is on the stage from first frame to gone, ms. */
export function stageMs(t: OpenTimes): number {
  return beatStarts(t).linger;
}

export function beatOf(s: OpenState): OpenBeat {
  const b = beatStarts(s.times);
  if (s.ms < b.menace) return 'arrive';
  if (s.ms < b.fling) return 'menace';
  if (s.ms < b.retreat) return 'fling';
  if (s.ms < b.linger) return 'retreat';
  return s.ms < b.done ? 'linger' : 'done';
}

/** What happened this step. */
export interface OpenEvents {
  /** He landed (the thud). */
  landed: boolean;
  /** The cage left his arm for its corner. */
  flung: boolean;
  /** He turned to go: the first wave may come. */
  retreating: boolean;
  /** He is off the stage; his shadow hangs on. */
  gone: boolean;
  /** The shadow has faded: the warning is over. */
  done: boolean;
}

/**
 * Moves the warning on by `dtMs`. `pressed` is a tap or a shot: before the fling it hurries him (his
 * drop still finishes, then he goes straight to the fling); the warning can be hurried, never stopped
 * or run backwards. A frozen frame (hit-stop) moves nothing.
 */
export function stepOpen(
  s: OpenState,
  dtMs: number,
  pressed: boolean,
  frozen: boolean,
): OpenEvents {
  const ev: OpenEvents = {
    landed: false,
    flung: false,
    retreating: false,
    gone: false,
    done: false,
  };
  if (frozen) return ev;
  const b = beatStarts(s.times);
  const before = s.ms;
  if (pressed && before < b.fling) s.hurried = true;
  let now = before + Math.max(0, dtMs);
  if (s.hurried && now >= b.menace && now < b.fling) now = b.fling;
  s.ms = now;
  if (s.flinchMs > 0) s.flinchMs = Math.max(0, s.flinchMs - dtMs);
  else s.glareMs = Math.max(0, s.glareMs - dtMs);
  const crossed = (at: number): boolean => before < at && now >= at;
  ev.landed = crossed(b.menace);
  ev.flung = crossed(b.fling);
  ev.retreating = crossed(b.retreat);
  ev.gone = crossed(b.linger);
  ev.done = crossed(b.done);
  return ev;
}

/** True while he is on the stage and can be splashed. */
export function onStage(s: OpenState): boolean {
  return s.ms < beatStarts(s.times).linger;
}

/**
 * A splash reached him. He shrugs it off: a flinch, then a glare, and the warning goes on exactly as
 * it was (the clock is untouched). Returns false once he has gone.
 */
export function hitOpen(s: OpenState): boolean {
  if (!onStage(s)) return false;
  s.flinchMs = FLINCH_MS;
  s.glareMs = GLARE_MS;
  s.hits++;
  return true;
}

/** When the first wave may be thrown, ms on the warning's clock: just before he turns to go (`WAVES_LEAD_MS`), never before the fling. */
export function wavesFromMs(t: OpenTimes): number {
  const b = beatStarts(t);
  return Math.max(b.fling, b.retreat - WAVES_LEAD_MS);
}

/** True until the first wave may come: no wave is thrown while the warning holds the stage. */
export function holdsWaves(s: OpenState): boolean {
  return s.ms < wavesFromMs(s.times) + s.cageDelayMs;
}

/**
 * Where the round's story clock stands for the cage: it waits until the fling, the flung cage takes
 * the fling's length to reach its corner, and from then the corner cage is simply there.
 */
export function arcClockMs(s: OpenState): number {
  const since = s.ms - beatStarts(s.times).fling - s.cageDelayMs;
  if (since < 0) return 0;
  const fly = s.times.flingMs;
  if (since >= fly) return ARC.dropAtMs + ARC.dropMs + (since - fly);
  return ARC.dropAtMs - fly + since;
}

/** How far the flung cage is on its way to the corner, 0 to 1 (0 before the fling). */
export function cageFlightK(s: OpenState): number {
  const since = s.ms - beatStarts(s.times).fling;
  return Math.min(1, Math.max(0, since / s.times.flingMs));
}

/** What the rig plays from the fling on: the cage slams into its corner, the bars glint, the music and the colour drain. */
export function afterFlingRows(t: OpenTimes, cageDelayMs = 0): DramaRow[] {
  const land = t.flingMs + cageDelayMs;
  return [
    { t: land, action: 'slam' },
    { t: land, action: 'hitstop', p: { ms: AFTER_LANDING.hitstopMs } },
    { t: land, action: 'shake', p: { big: 1 } },
    { t: land + AFTER_LANDING.glintMs, action: 'glint' },
    { t: land + AFTER_LANDING.suckMs, action: 'suck' },
    { t: land + AFTER_LANDING.drainMs, action: 'drain' },
  ];
}

/** The prize lends its blaster for `ms`: how much is left at `now` (0 when over or not begun). */
export function lendLeftMs(startedAt: number | null, now: number, ms: number): number {
  if (startedAt === null) return 0;
  return Math.max(0, ms - (now - startedAt));
}

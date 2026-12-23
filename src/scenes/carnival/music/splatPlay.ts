/**
 * The sound of a splat and of the boss's drums, played on the band's own instruments (its palette) in the
 * chord sounding at the step. These take the conductor, the audio context and the graph, so they play in
 * the game and in an offline render alike.
 */

import type { Conductor } from '../../../audio/orchestra/Conductor';
import { CLEAR_CHANNEL, CLEAR_ROUTE } from '../../../audio/orchestra/conductorTuning';
import type { OrchestraGraph } from '../../../audio/orchestra/OrchestraGraph';
import { resolvePalette } from '../../../audio/orchestra/palette';
import type { InstrumentId, PaletteRole } from '../../../audio/orchestra/score.types';
import { AIR_WIND, BOSS_VOICE, SENDOFF, VOICES, type VoiceId } from './music.data';
import { sizeShift } from './musicRules';

/** One splat to sound. */
export interface SplatNote {
  readonly voice: VoiceId;
  /** An index into the chord's stacked tones (root, third, fifth, seventh or octave, octave). */
  readonly tone: number;
  /** The top rung of a streak: a ting lands on it. */
  readonly top: boolean;
  readonly step: number;
  /** Audio time the note falls on. */
  readonly time: number;
  readonly size: number;
  /** The band's first woodwind, when it has joined: the air voice plays on it. */
  readonly wind: InstrumentId | null;
  /** 0 to 1: a quieter note (a splat while the boss cannot be hurt). */
  readonly level?: number;
}

type Ctx = BaseAudioContext;

/** Plays palette roles; `clear` puts them on the clear channel (spared the band's duress and trim: the boss's drums). */
function player(conductor: Conductor, ctx: Ctx, graph: OrchestraGraph, clear = false) {
  const palette = resolvePalette(conductor.score);
  if (clear) graph.channel(CLEAR_CHANNEL, 0, 1, 0, CLEAR_ROUTE);
  const stinger = (
    role: PaletteRole,
    note: {
      step: number;
      time: number;
      tone?: number;
      floor?: number;
      gain: number;
      tonic?: boolean;
    },
  ): void => {
    conductor.stinger(ctx, graph, palette.instruments[role], note.step, note.time, {
      gain: note.gain,
      ...(note.tone === undefined ? {} : { tone: note.tone }),
      ...(note.floor === undefined ? {} : { floor: note.floor + palette.shift(role) }),
      ...(note.tonic ? { tonic: true } : {}),
      ...(clear ? { channel: CLEAR_CHANNEL } : {}),
    });
  };
  return { palette, stinger };
}

/** Sounds one splat. */
export function playSplat(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  n: SplatNote,
): void {
  const { stinger } = player(conductor, ctx, graph);
  const spec = VOICES[n.voice];
  const level = n.level ?? 1;
  const at = { step: n.step, time: n.time };
  const shift = sizeShift(n.size);
  if (n.voice === 'heavy') {
    // A low drum climbing the chord with a bright knock over it (a phone has no bass).
    stinger('boom', { ...at, tone: n.tone, floor: 36, gain: (spec.boom ?? 0.25) * level });
    stinger('thump', { ...at, gain: spec.gain * level });
    stinger('tap', { ...at, tone: n.tone, floor: 84, gain: 0.08 * level });
    return;
  }
  if (n.voice === 'air' && n.wind) {
    conductor.stinger(ctx, graph, n.wind, n.step, n.time, {
      tone: n.tone,
      floor: AIR_WIND.floor,
      gain: AIR_WIND.gain * level,
    });
    return;
  }
  stinger(spec.role, { ...at, tone: n.tone, floor: spec.floor + shift, gain: spec.gain * level });
  if (spec.ting !== undefined && (n.voice === 'treasure' || n.top))
    stinger('ting', { ...at, gain: spec.ting * level });
  else if (n.top) stinger('ting', { ...at, gain: 0.1 * level });
}

/** The send-off of a tough target: the top of the chord, a ting, and a crash when it was heavy. */
export function playSendOff(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  at: { step: number; time: number },
  heavy: boolean,
): void {
  const { stinger } = player(conductor, ctx, graph);
  stinger('chime', { ...at, tone: 4, floor: SENDOFF.floor, gain: SENDOFF.gain });
  stinger('ting', { ...at, gain: SENDOFF.ting });
  if (heavy) stinger('crash', { ...at, gain: SENDOFF.crash });
}

/** A hit on the boss's body (the bass drum and a stick click), on his weak point (the timpani, climbing; a bell; a crash every fourth), or while he cannot be hurt (a dull knock); on the clear channel, above the band's trim and its water. */
export function playBossHit(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  at: { step: number; time: number },
  hit: { kind: 'body' | 'weak' | 'muted'; tone: number; crash: boolean },
): void {
  const { stinger } = player(conductor, ctx, graph, true);
  const v = BOSS_VOICE;
  if (hit.kind === 'muted') {
    stinger('knock', { ...at, tone: 0, floor: v.muted.floor, gain: v.muted.gain });
    return;
  }
  if (hit.kind === 'body') {
    stinger('thump', { ...at, gain: v.body.thump });
    stinger('tap', { ...at, tone: 0, floor: v.body.clickFloor, gain: v.body.click });
    return;
  }
  stinger('boom', { ...at, tone: hit.tone, floor: v.weak.boomFloor, gain: v.weak.boom });
  stinger('chime', { ...at, tone: hit.tone, floor: v.weak.bellFloor, gain: v.weak.bell });
  if (hit.crash) stinger('crash', { ...at, gain: v.weak.crash });
}

/** The roll under the last tenth of his health. */
export function playBossRoll(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  at: { step: number; time: number },
): void {
  player(conductor, ctx, graph, true).stinger('roll', { ...at, gain: BOSS_VOICE.roll.gain });
}

/** He lands: two low drum notes (the warning, by ear) and a thud. */
export function playBossArrival(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  at: { step: number; time: number },
): void {
  const { stinger } = player(conductor, ctx, graph, true);
  const gap = conductor.metre.gestureSeconds * BOSS_VOICE.arrival.gapGestures;
  stinger('boom', { ...at, tonic: true, tone: 0, floor: 36, gain: BOSS_VOICE.arrival.boom });
  stinger('boom', {
    step: at.step,
    time: at.time + gap,
    tonic: true,
    tone: 2,
    floor: 36,
    gain: BOSS_VOICE.arrival.boom * 0.9,
  });
  stinger('thump', { step: at.step, time: at.time + gap, gain: BOSS_VOICE.arrival.thump });
}

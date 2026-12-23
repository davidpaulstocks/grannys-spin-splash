/**
 * The send-off of a tough target and the boss's drums, played on the band's own instruments (its palette) in
 * the chord sounding at the step (a splash's own note is `themePlay.ts`). These take the conductor, the audio
 * context and the graph, so they play in the game and in an offline render alike.
 */

import type { Conductor } from '../../../audio/orchestra/Conductor';
import { CLEAR_CHANNEL, CLEAR_ROUTE } from '../../../audio/orchestra/conductorTuning';
import type { OrchestraGraph } from '../../../audio/orchestra/OrchestraGraph';
import { resolvePalette } from '../../../audio/orchestra/palette';
import type { PaletteRole } from '../../../audio/orchestra/score.types';
import { LAYERS } from './build.data';
import { BOSS_VOICE, SENDOFF } from './music.data';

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

/** A layer of the band joins on this bar line: the band's shimmer and a soft swell, on the clear channel. */
export function playLayerEntrance(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  at: { step: number; time: number },
): void {
  const { stinger } = player(conductor, ctx, graph, true);
  stinger('shimmer', { ...at, gain: LAYERS.shimmer });
  stinger('swell', { ...at, gain: LAYERS.swell });
}

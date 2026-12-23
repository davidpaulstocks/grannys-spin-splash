/**
 * The sounds of the climax and of a hurt, on the band's own instruments and on the caged singer's: the
 * cage's heartbeat, the singer's notes (a crack, a plea, the homecoming), the roll-call, the "ouch" and a
 * knock-out's three falling notes. All on the clear channel, so they stay bright over a band under water.
 * They take the conductor, the context and the graph, so they play in the game and in a render alike.
 */

import type { Conductor } from '../../../audio/orchestra/Conductor';
import { CLEAR_CHANNEL, CLEAR_ROUTE } from '../../../audio/orchestra/conductorTuning';
import { soloMidi, type SoloNote } from '../../../audio/orchestra/guestSolo';
import type { OrchestraGraph } from '../../../audio/orchestra/OrchestraGraph';
import { resolvePalette } from '../../../audio/orchestra/palette';
import type { PaletteRole } from '../../../audio/orchestra/score.types';
import { pitchClass, scaleDegree } from '../../../audio/orchestra/theory';
import { rollCallGain, rollCallPitches, rollCallTiming } from './climaxRules';
import { CLIMAX, HURT } from './music.data';
import type { SingerVoice } from './singers';

type Ctx = BaseAudioContext;
interface At {
  readonly step: number;
  readonly time: number;
}

/** The clear channel, made with its own route the first time it is asked for. */
function clear(graph: OrchestraGraph): string {
  graph.channel(CLEAR_CHANNEL, 0, 1, 0, CLEAR_ROUTE);
  return CLEAR_CHANNEL;
}

/** Plays a palette role on the clear channel. */
function role(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  r: PaletteRole,
  at: At,
  o: { gain: number; tone?: number; floor?: number; tonic?: boolean },
): void {
  const palette = resolvePalette(conductor.score);
  conductor.stinger(ctx, graph, palette.instruments[r], at.step, at.time, {
    gain: o.gain,
    channel: clear(graph),
    ...(o.tone === undefined ? {} : { tone: o.tone }),
    ...(o.floor === undefined ? {} : { floor: o.floor + palette.shift(r) }),
    ...(o.tonic ? { tonic: true } : {}),
  });
}

/** One heartbeat of the cage: a bass drum with a soft timpani and a soft knock on the home note (a phone has no bass), then a quieter dub a gesture after. */
export function playHeartbeat(conductor: Conductor, ctx: Ctx, graph: OrchestraGraph, at: At): void {
  const h = CLIMAX.heart;
  const dub = { step: at.step, time: at.time + conductor.metre.gestureSeconds };
  role(conductor, ctx, graph, 'thump', at, { gain: h.thump });
  role(conductor, ctx, graph, 'boom', at, {
    gain: h.boom,
    tone: 0,
    floor: h.boomFloor,
    tonic: true,
  });
  role(conductor, ctx, graph, 'knock', at, {
    gain: h.knock,
    tone: 0,
    floor: h.knockFloor,
    tonic: true,
  });
  role(conductor, ctx, graph, 'thump', dub, { gain: h.thump * h.dub });
}

/** One note on the singer's instrument (MIDI `midi`), held `holdSeconds`; a drum plays its hit and the band's bell sings the note. */
export function playSingerNote(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  voice: SingerVoice,
  note: { midi: number; at: At; gain: number; holdSeconds: number },
): void {
  const channel = clear(graph);
  if (voice.pitched) {
    conductor.stinger(ctx, graph, voice.instrument, note.at.step, note.at.time, {
      midi: note.midi,
      gain: note.gain,
      holdSeconds: note.holdSeconds,
      channel,
    });
    return;
  }
  conductor.stinger(ctx, graph, voice.instrument, note.at.step, note.at.time, {
    gain: note.gain * 0.8,
    channel,
  });
  const palette = resolvePalette(conductor.score);
  conductor.stinger(ctx, graph, palette.instruments.chime, note.at.step, note.at.time, {
    midi: note.midi + palette.shift('chime'),
    gain: note.gain * 0.7,
    channel,
  });
}

/** The MIDI pitch of a theme note in the band's key, on the singer's register (a drum's tune on the bell's). */
export function singerMidi(conductor: Conductor, voice: SingerVoice, note: SoloNote): number {
  const floor = voice.pitched ? voice.floor : 79;
  return soloMidi(note, conductor.score.tonic, conductor.score.mode, floor);
}

/** The homecoming: theme notes from step `notes[i].step`, timed from the clock's `origin`. */
export function playHomecoming(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  voice: SingerVoice,
  notes: readonly SoloNote[],
  origin: number,
): void {
  for (const note of notes) {
    const time = conductor.timeOfStep(note.step, origin);
    playSingerNote(conductor, ctx, graph, voice, {
      midi: singerMidi(conductor, voice, note),
      at: { step: note.step, time },
      gain: CLIMAX.singer.gain,
      holdSeconds: note.steps * conductor.stepSeconds * 0.92,
    });
  }
}

/** The roll-call from audio time `at.time`: each freed singer's note in turn, a run up the home chord, held so the chord builds. */
export function playRollCall(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  voices: readonly SingerVoice[],
  at: At,
): number[] {
  const { tonic, mode } = conductor.score;
  const pitches = rollCallPitches(voices, tonic, mode);
  const { gap, holds } = rollCallTiming(voices.length, conductor.metre.gestureSeconds);
  const gain = rollCallGain(voices.length);
  voices.forEach((voice, i) => {
    playSingerNote(conductor, ctx, graph, voice, {
      midi: pitches[i] ?? 0,
      at: { step: at.step, time: at.time + i * gap },
      gain,
      holdSeconds: holds[i] ?? 0.5,
    });
  });
  return pitches;
}

/** The "ouch" of a lost heart: two falling notes, low, on the band's knock. */
export function playOuch(conductor: Conductor, ctx: Ctx, graph: OrchestraGraph, at: At): void {
  const o = HURT.ouch;
  o.tones.forEach((tone, i) => {
    const time = at.time + i * conductor.metre.gestureSeconds;
    role(
      conductor,
      ctx,
      graph,
      'knock',
      { step: at.step, time },
      { gain: o.gain, tone, floor: o.floor },
    );
  });
}

/** A knock-out: three falling notes of the key on the caged singer's instrument, a beat apart. */
export function playKnockOut(
  conductor: Conductor,
  ctx: Ctx,
  graph: OrchestraGraph,
  voice: SingerVoice,
  at: At,
): void {
  const { tonic, mode } = conductor.score;
  const beat = conductor.metre.beatSeconds;
  const floor = voice.pitched ? voice.floor : 79;
  CLIMAX.knockOut.degrees.forEach((degree, i) => {
    playSingerNote(conductor, ctx, graph, voice, {
      midi: scaleDegree(pitchClass(tonic), mode, degree, floor),
      at: { step: at.step, time: at.time + i * beat },
      gain: CLIMAX.knockOut.gain,
      holdSeconds: beat * (i === 2 ? 2 : 0.9),
    });
  });
}

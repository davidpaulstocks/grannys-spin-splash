/**
 * Dev-only: the end of `__renderCarnival`'s scripted world, scheduled with the game's own pieces: the boss's
 * drums, the cage (a heartbeat quickening under a muffled band, the singer pleading), the burst (the fanfare,
 * the cracks, the singer carrying the tune home onto the closing chord) and the roll-call.
 */

import type { Conductor } from '../audio/orchestra/Conductor';
import type { OrchestraGraph } from '../audio/orchestra/OrchestraGraph';
import { playClosingChord, playFanfare } from '../audio/orchestra/setPieces';
import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import {
  cadenceStep,
  heartGrid,
  homecoming,
  themeNote,
} from '../scenes/carnival/music/climaxRules';
import {
  playHeartbeat,
  playHomecoming,
  playRollCall,
  playSingerNote,
  singerMidi,
} from '../scenes/carnival/music/climaxPlay';
import { cadenceMsFor } from '../scenes/carnival/music/climaxTiming';
import { BOSS_VOICE, CLIMAX } from '../scenes/carnival/music/music.data';
import { singerVoice, type SingerVoice } from '../scenes/carnival/music/singers';
import { playBossHit } from '../scenes/carnival/music/splatPlay';
import { STAMP_AT_MS, WIN } from '../scenes/carnival/win/win.data';

/** The boss's fight, his last blow, the cage, the burst, the roll-call and the end (seconds). */
export const BOSS_FROM = 42;
export const LAST_BLOW = 56;
export const CAGE_FROM = LAST_BLOW + BOSS_VOICE.breathMs / 1000 + 1;
export const BURST_AT = CAGE_FROM + 5;
export const ROLL_CALL_AT = BURST_AT + (WIN.burstHoldMs + STAMP_AT_MS) / 1000;
export const RENDER_END = BURST_AT + (WIN.burstHoldMs + WIN.totalMs) / 1000 + 1;
const BOSS_HIT_EVERY_S = 0.8;
const CRACKS_AT = [0.3, 0.9];

/** What the end plays into. */
export interface ClimaxStage {
  readonly ctx: BaseAudioContext;
  readonly graph: OrchestraGraph;
  readonly conductor: Conductor;
  readonly placeId: string;
}

/** When the cadence lands (it is a beat step) for this conductor. */
export function cadenceTime(conductor: Conductor): { step: number; time: number } {
  const burstStep = Math.ceil(BURST_AT / conductor.stepSeconds);
  const step = cadenceStep(
    burstStep,
    cadenceMsFor(true),
    conductor.stepSeconds,
    conductor.metre.stepsPerBeat,
  );
  return { step, time: conductor.timeOfStep(step, 0) };
}

/** The boss's health at `t` (1 when the fight starts, 0 at the last blow). */
export function bossShareAt(t: number): number {
  return Math.max(0, Math.min(1, 1 - (t - BOSS_FROM) / (LAST_BLOW - BOSS_FROM)));
}

/** One step of the cage: the heartbeat on its quickening grid and, given a voice, the singer's plea (the `index`-th note of the tune). */
export function cageStep(
  s: ClimaxStage,
  step: number,
  t: number,
  voice: SingerVoice | null,
  index: number,
): void {
  const { ctx, graph, conductor } = s;
  const urgency = (t - CAGE_FROM) / (BURST_AT - CAGE_FROM);
  if (step % heartGrid(urgency, conductor.metre.stepsPerBeat) === 0)
    playHeartbeat(conductor, ctx, graph, { step, time: t });
  if (!voice) return;
  const note = themeNote(conductor.metre.stepsPerBar, index);
  playSingerNote(conductor, ctx, graph, voice, {
    midi: singerMidi(conductor, voice, note),
    at: { step, time: t },
    gain: CLIMAX.plea.gain,
    holdSeconds: CLIMAX.plea.holdBeats * conductor.metre.beatSeconds,
  });
}

/** The boss's drums: body, weak point and a hit while he cannot be hurt, in turn, his weak point climbing with his health. */
export function bossDrums(s: ClimaxStage): void {
  const { ctx, graph, conductor } = s;
  let n = 0;
  for (let t = BOSS_FROM + 0.4; t < LAST_BLOW; t += BOSS_HIT_EVERY_S) {
    const step = Math.floor(t / conductor.stepSeconds) + 1;
    const time = conductor.timeOfStep(step, 0);
    const kind = n % 3 === 0 ? 'body' : n % 3 === 1 ? 'weak' : 'muted';
    const tone = BOSS_VOICE.tones[Math.min(3, Math.floor((1 - bossShareAt(t)) * 4))] ?? 0;
    const crash = kind === 'weak' && n % 12 === 1;
    playBossHit(conductor, ctx, graph, { step, time }, { kind, tone, crash });
    n++;
  }
}

/** The burst: the fanfare, the cracks before it, the homecoming, the closing chord on the cadence, the roll-call. */
export function burstAndAfter(s: ClimaxStage, cadence: { step: number; time: number }): void {
  const { ctx, graph, conductor } = s;
  const voice = singerVoice(s.placeId);
  const m = conductor.metre;
  const burstStep = Math.ceil(BURST_AT / conductor.stepSeconds);
  if (voice) {
    CRACKS_AT.forEach((k, i) => {
      const time = CAGE_FROM + k;
      playSingerNote(conductor, ctx, graph, voice, {
        midi: singerMidi(conductor, voice, themeNote(m.stepsPerBar, i)),
        at: { step: Math.floor(time / conductor.stepSeconds), time },
        gain: CLIMAX.crack.gain,
        holdSeconds: m.beatSeconds,
      });
    });
    const from = burstStep + m.stepsPerBeat * CLIMAX.singer.leadBeats;
    const hold = CLIMAX.singer.holdBeats * m.stepsPerBeat;
    const notes = homecoming(m.stepsPerBar, from, cadence.step, hold);
    playHomecoming(conductor, ctx, graph, voice, notes, 0);
  }
  playFanfare(conductor, ctx, graph, burstStep, conductor.timeOfStep(burstStep, 0));
  playClosingChord(conductor, ctx, graph, cadence.step, cadence.time);
  const index = MAP_PLACES.findIndex((p) => p.id === s.placeId);
  const voices = MAP_PLACES.slice(0, Math.max(0, index) + 1)
    .map((p) => singerVoice(p.id))
    .filter((v): v is SingerVoice => v !== null);
  playRollCall(conductor, ctx, graph, voices, { step: cadence.step, time: ROLL_CALL_AT });
}

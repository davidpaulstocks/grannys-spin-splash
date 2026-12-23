/**
 * Dev-only: the player in `__renderCarnival`'s scripted world. Splashes at a child's pace (one every 1.4 s),
 * a cascade, a stretch with no splash; every splash's note is played by the game's own `SplatSinger` (through
 * a port that answers as the running band would, at the splash's moment) and its impact by the hits' own plan,
 * the pop tuned to the note, as `CarnivalAudio.hit` does. It measures; it cannot hear.
 */

import { HitGate } from '../audio/hits/HitGate';
import { HIT_LEAD_S, HIT_LEVEL } from '../audio/hits/hitVoices.data';
import { hitLength, makeHitBuffers, scheduleHit } from '../audio/hits/HitVoicePlayer';
import { chordPitches } from '../audio/asmr/chordTones';
import { CUE_MIN_LEAD_SECONDS, type CueAt, type Live } from '../audio/orchestra/OrchestraCore';
import type { Conductor } from '../audio/orchestra/Conductor';
import type { OrchestraGraph } from '../audio/orchestra/OrchestraGraph';
import { planHit } from '../scenes/carnival/hitsound/hitPlan';
import { Combo } from '../scenes/carnival/carnivalRules';
import type { VoiceId } from '../scenes/carnival/music/music.data';
import { NoteLog } from '../scenes/carnival/music/NoteLog';
import type { OrchestraPort } from '../scenes/carnival/music/orchestraPort';
import { SplatSinger } from '../scenes/carnival/music/SplatSinger';
import type { LeadVoice } from '../scenes/carnival/music/themePlay';
import { noteTime } from '../scenes/carnival/music/themeRules';

/** The script's times, seconds. */
export const OPEN_TO = 4;
export const CHAIN_AT = 18;
export const IDLE_FROM = 26;
export const IDLE_TO = 34;
export const SPLASHES_TO = 41.5;
const CHILD_EVERY_S = 1.4;
const CHAIN_LINKS = 6;
const CHAIN_GAP_S = 0.15;
const SIZE = 130;
const VOICES: readonly VoiceId[] = ['soft', 'hard', 'treasure', 'air', 'sneak', 'heavy'];

/** Every splash of the waves, in time order (seconds). */
export function splashTimes(): number[] {
  const out: number[] = [];
  for (let t = OPEN_TO; t < CHAIN_AT; t += CHILD_EVERY_S) out.push(t);
  for (let i = 0; i < CHAIN_LINKS; i++) out.push(CHAIN_AT + i * CHAIN_GAP_S);
  for (let t = CHAIN_AT + CHILD_EVERY_S; t < IDLE_FROM; t += CHILD_EVERY_S) out.push(t);
  for (let t = IDLE_TO; t < SPLASHES_TO; t += CHILD_EVERY_S) out.push(t);
  return out;
}

/** One splash and what it played. */
export interface Splash {
  readonly at: number;
  readonly noteAt: number;
  readonly midi: number | null;
}

/** What the player plays into: the notes into `graph` (a muted one to leave them out), the impacts into `hitsOut` when `hits`. */
export interface PlayerStage {
  readonly ctx: BaseAudioContext;
  readonly graph: OrchestraGraph;
  readonly conductor: Conductor;
  readonly lead: (LeadVoice & { readonly floor: number }) | null;
  /** Where the hits go (in the game a bus of their own; here they meet the band at the destination). */
  readonly hitsOut: AudioNode;
  readonly hits: boolean;
}

/** A port that answers as the running band would at audio time `now()`. */
function offlinePort(s: PlayerStage, now: () => number): OrchestraPort {
  const live = { ctx: s.ctx, graph: s.graph, conductor: s.conductor } as unknown as Live;
  const at = (grid: number): CueAt => {
    const c = s.conductor;
    const earliest = now() + CUE_MIN_LEAD_SECONDS;
    const step = Math.ceil(earliest / c.stepSeconds / grid - 1e-9) * grid;
    return {
      step,
      time: c.timeOfStep(step, 0),
      prevTime: c.timeOfStep(step - 1, 0),
      origin: 0,
      earliest,
    };
  };
  const none = (): undefined => undefined;
  return {
    cue: (play, grid = 1) => {
      play(live, at(grid));
      return true;
    },
    ringCue: () => false,
    updateMix: none,
    onSpinnerHit: none,
    setRoundProgress: none,
    onFrenzyStart: none,
    finishAt: none,
    activeScore: () => s.conductor.score,
    seatInstrument: (seat) => s.conductor.seatInstrument(seat),
    pollNotes: none,
    pollEntrances: none,
  };
}

/** Plays every splash; returns when each landed and the note it played. */
export function playSplashes(s: PlayerStage): Splash[] {
  let clock = 0;
  const singer = new SplatSinger(
    offlinePort(s, () => clock),
    new NoteLog(() => clock * 1000),
  );
  singer.reset(s.conductor.score, s.lead);
  const buffers = makeHitBuffers(s.ctx);
  const combo = new Combo();
  const gate = new HitGate();
  return splashTimes().map((t, i) => {
    clock = t;
    const voice = VOICES[i % VOICES.length] ?? 'soft';
    const midi = singer.note(t * 1000, voice, SIZE).midi;
    if (s.hits) {
      const step = Math.floor(t / s.conductor.stepSeconds);
      const chord = chordPitches(s.conductor.chordAt(step));
      const ask = {
        material: voice,
        size: SIZE,
        chord,
        chain: combo.hit(t * 1000),
        final: true,
        bullseye: false,
      };
      const layers = planHit(midi === null ? ask : { ...ask, note: midi });
      const t0 = t + HIT_LEAD_S;
      const gain = gate.admit(t0, hitLength(layers));
      if (gain !== null) scheduleHit(s.ctx, s.hitsOut, buffers, layers, 0, t0, HIT_LEVEL * gain);
    }
    const noteAt = noteTime(t + CUE_MIN_LEAD_SECONDS, 0, s.conductor.stepSeconds);
    return { at: t, noteAt, midi };
  });
}

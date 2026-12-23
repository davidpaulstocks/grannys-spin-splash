/**
 * Dev-only: the scripted world `__renderCarnival` renders, scheduled straight onto an offline graph with
 * the game's own pieces (the conductor, the splat voices, the boss's drums, the band's duress and trim,
 * the cage's heartbeat and singer, the burst's fanfare, Frenzy and homecoming, the closing chord, the
 * roll-call). Times are seconds from the start; `windows` names what each stretch is for the readings.
 */

import type { Conductor } from '../audio/orchestra/Conductor';
import { SPRAY_CONTOUR } from '../audio/orchestra/conductorTuning';
import { OPEN } from '../audio/orchestra/duress';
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
import { BOSS_VOICE, CLIMAX, HOLD, HURT, type VoiceId } from '../scenes/carnival/music/music.data';
import { bandTrim, bossSeats, SplatTones, splatTime } from '../scenes/carnival/music/musicRules';
import { singerVoice, type SingerVoice } from '../scenes/carnival/music/singers';
import { playBossHit, playSplat } from '../scenes/carnival/music/splatPlay';
import { STAMP_AT_MS, WIN } from '../scenes/carnival/win/win.data';

/** One scripted stretch of the world: its seconds, how many play, and what it is. */
export interface RenderWindow {
  readonly name: string;
  readonly from: number;
  readonly to: number;
  readonly seats: (cap: number) => number;
  readonly boss?: boolean;
}

export const WINDOWS: readonly RenderWindow[] = [
  { name: 'wave1', from: 0, to: 12, seats: () => 4 },
  { name: 'mid', from: 12, to: 30, seats: (cap) => Math.ceil(cap * 0.55) },
  { name: 'late', from: 30, to: 42, seats: (cap) => cap },
  { name: 'boss1', from: 42, to: 46, seats: () => 2, boss: true },
  { name: 'boss2', from: 46, to: 50, seats: (cap) => bossSeats(0.5, cap), boss: true },
  { name: 'boss3', from: 50, to: 56, seats: (cap) => cap, boss: true },
];
/** The boss's fight begins here. */
const BOSS_FROM = 42;
/** A heart is lost here (in the middle band). */
export const HURT_AT = 24;
/** The last blow, then the breath; the cage; the burst. */
export const LAST_BLOW = 56;
export const CAGE_FROM = LAST_BLOW + BOSS_VOICE.breathMs / 1000 + 1;
export const BURST_AT = CAGE_FROM + 5;
/** The roll-call (the stamp of the end-of-place moment) and the end of the render. */
export const ROLL_CALL_AT = BURST_AT + (WIN.burstHoldMs + STAMP_AT_MS) / 1000;
export const RENDER_END = BURST_AT + (WIN.burstHoldMs + WIN.totalMs) / 1000 + 1;
const VOICES: readonly VoiceId[] = ['soft', 'hard', 'treasure', 'air', 'sneak', 'heavy'];
const SPLAT_EVERY_S = 0.8;
const CRACKS_AT = [0.3, 0.9];

/** What the script needs to play into. */
export interface ScriptStage {
  readonly ctx: BaseAudioContext;
  readonly graph: OrchestraGraph;
  readonly conductor: Conductor;
  readonly cap: number;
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

/** The band's steps, the trims and the duress, the splats and the hurt; with `drumsOnly`, the boss's drums and the heartbeat alone. */
export function scheduleWorld(s: ScriptStage, drumsOnly: boolean): void {
  const { ctx, graph, conductor, cap } = s;
  const stepOf = (t: number): number => Math.floor(t / conductor.stepSeconds);
  const cadence = cadenceTime(conductor);
  const voice = singerVoice(s.placeId);
  const bar = conductor.metre.stepsPerBar * conductor.stepSeconds;
  let lastTrim = -1;
  let lastArc = -1;
  let plea = 2;
  for (let step = 0; step < cadence.step; step++) {
    const t = conductor.timeOfStep(step, 0);
    const w = WINDOWS.find((x) => t >= x.from && t < x.to);
    const caged = t >= CAGE_FROM && t < BURST_AT;
    const burst = t >= BURST_AT;
    const pleads = !drumsOnly && t >= CAGE_FROM + bar && step % conductor.metre.stepsPerBar === 0;
    if (caged) cageStep(s, step, t, pleads ? voice : null, plea);
    if (caged && pleads) plea++;
    if (drumsOnly) continue;
    const playing = burst ? conductor.seatCount : w ? w.seats(cap) : t < LAST_BLOW + 0.65 ? 0 : cap;
    const charge = caged ? 0.3 : 0.8;
    const mode = burst ? 'burst' : t >= BOSS_FROM ? 'boss' : 'play';
    const trim = bandTrim(burst ? conductor.seatCount : playing, cap, mode);
    if (Math.abs(trim - lastTrim) > 0.01) graph.duress.trim(trim, 0.3, t);
    lastTrim = trim;
    const charges = Array.from({ length: conductor.seatCount }, (_, i) =>
      i < playing ? charge : 0,
    );
    const arc = burst
      ? 1
      : w?.name === 'boss3'
        ? 0.75
        : Math.min(0.6, (playing / conductor.seatCount) * 0.75);
    if (arc !== lastArc) graph.setArc(arc, t);
    lastArc = arc;
    conductor.scheduleStep(
      ctx,
      graph,
      step,
      t,
      { charges, frenzy: burst, finale: w?.name === 'boss3' },
      () => undefined,
    );
  }
  if (drumsOnly) return bossDrums(s, stepOf);
  splats(s, stepOf);
  bossDrums(s, stepOf);
  graph.duress.plunge(HURT.plunge, HURT_AT);
  graph.duress.hold(HOLD.hush.depth, HOLD.hush.inS, CAGE_FROM);
  graph.duress.hold(OPEN, 0.04, BURST_AT);
  playClosingChord(
    conductor,
    ctx,
    graph,
    stepOf(LAST_BLOW) + 4,
    LAST_BLOW + BOSS_VOICE.breathMs / 1000,
  );
  burstAndAfter(s, cadence, voice);
}

/** One step of the cage: the heartbeat on its quickening grid and, given a voice, the singer's plea (the `index`-th note of the tune). */
function cageStep(
  s: ScriptStage,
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
  const holdSeconds = CLIMAX.plea.holdBeats * conductor.metre.beatSeconds;
  playSingerNote(conductor, ctx, graph, voice, {
    midi: singerMidi(conductor, voice, note),
    at: { step, time: t },
    gain: CLIMAX.plea.gain,
    holdSeconds,
  });
}

function splats(s: ScriptStage, stepOf: (t: number) => number): void {
  const { ctx, graph, conductor } = s;
  const tones = new SplatTones();
  let n = 0;
  for (let t = 0.5; t < LAST_BLOW - 1; t += SPLAT_EVERY_S) {
    const w = WINDOWS.find((x) => t >= x.from && t < x.to);
    if (w?.boss) continue;
    const step = stepOf(t) + 1;
    const time = splatTime(
      t,
      conductor.timeOfStep(step - 1, 0),
      conductor.timeOfStep(step, 0),
      conductor.stepSeconds,
    );
    const next = tones.next(t * 1000, SPRAY_CONTOUR);
    playSplat(conductor, ctx, graph, {
      voice: VOICES[n++ % VOICES.length] ?? 'soft',
      tone: next.tone,
      top: next.top,
      step,
      time,
      size: 130,
      wind: null,
    });
  }
}

function bossDrums(s: ScriptStage, stepOf: (t: number) => number): void {
  const { ctx, graph, conductor } = s;
  let n = 0;
  for (let t = BOSS_FROM + 0.4; t < LAST_BLOW; t += SPLAT_EVERY_S) {
    const step = stepOf(t) + 1;
    const time = conductor.timeOfStep(step, 0);
    const kind = n % 3 === 0 ? 'body' : n % 3 === 1 ? 'weak' : 'muted';
    const share = 1 - (t - BOSS_FROM) / (LAST_BLOW - BOSS_FROM);
    const tone = BOSS_VOICE.tones[Math.min(3, Math.floor((1 - share) * 4))] ?? 0;
    playBossHit(
      conductor,
      ctx,
      graph,
      { step, time },
      { kind, tone, crash: kind === 'weak' && n % 12 === 1 },
    );
    n++;
  }
}

/** The burst: the fanfare, the cracks before it, the homecoming, the closing chord on the cadence, the roll-call. */
function burstAndAfter(
  s: ScriptStage,
  cadence: { step: number; time: number },
  voice: SingerVoice | null,
): void {
  const { ctx, graph, conductor } = s;
  const m = conductor.metre;
  const burstStep = Math.ceil(BURST_AT / conductor.stepSeconds);
  if (voice) {
    CRACKS_AT.forEach((k, i) => {
      const time = CAGE_FROM + k;
      const note = themeNote(m.stepsPerBar, i);
      playSingerNote(conductor, ctx, graph, voice, {
        midi: singerMidi(conductor, voice, note),
        at: { step: Math.floor(time / conductor.stepSeconds), time },
        gain: CLIMAX.crack.gain,
        holdSeconds: m.beatSeconds,
      });
    });
    const from = burstStep + m.stepsPerBeat * CLIMAX.singer.leadBeats;
    playHomecoming(
      conductor,
      ctx,
      graph,
      voice,
      homecoming(m.stepsPerBar, from, cadence.step, CLIMAX.singer.holdBeats * m.stepsPerBeat),
      0,
    );
  }
  playFanfare(conductor, ctx, graph, burstStep, conductor.timeOfStep(burstStep, 0));
  playClosingChord(conductor, ctx, graph, cadence.step, cadence.time);
  const index = MAP_PLACES.findIndex((p) => p.id === s.placeId);
  const voices = MAP_PLACES.slice(0, Math.max(0, index) + 1)
    .map((p) => singerVoice(p.id))
    .filter((v): v is SingerVoice => v !== null);
  playRollCall(conductor, ctx, graph, voices, { step: cadence.step, time: ROLL_CALL_AT });
}

/**
 * Dev-only: renders a world's Carnival music offline and measures it (`window.__renderCarnival()`).
 * A scripted minute: the band grows as the player splashes (four, then eight, then the whole earned
 * band), the splats sing on their voices, the boss is a drum duet in three phases, then the last blow's
 * crash and closing chord. Reads each window's level, the loudest sample, the share at the ceiling and
 * how much of the boss's drums survive a phone speaker's high-pass. It measures; it cannot hear.
 */

import { Conductor, seatChannel } from '../audio/orchestra/Conductor';
import { SPRAY_CONTOUR } from '../audio/orchestra/conductorTuning';
import { OrchestraGraph, resolveRoom } from '../audio/orchestra/OrchestraGraph';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { playClosingChord } from '../audio/orchestra/setPieces';
import { createCompositePlayer } from '../audio/orchestra/synth/SynthPlayer';
import { resolveScore, SCORES } from '../audio/scores';
import { BOSS_VOICE, type VoiceId } from '../scenes/carnival/music/music.data';
import {
  bandTrim,
  bossSeats,
  seatPlan,
  SplatTones,
  splatTime,
} from '../scenes/carnival/music/musicRules';
import { playBossHit, playSplat } from '../scenes/carnival/music/splatPlay';

/** One scripted window of the world: its seconds, how many play and what is happening. */
interface Window {
  readonly name: string;
  readonly from: number;
  readonly to: number;
  readonly seats: (cap: number) => number;
  readonly boss?: boolean;
}
const WINDOWS: readonly Window[] = [
  { name: 'wave1', from: 0, to: 12, seats: () => 4 },
  { name: 'mid', from: 12, to: 30, seats: (cap) => Math.ceil(cap * 0.55) },
  { name: 'late', from: 30, to: 42, seats: (cap) => cap },
  { name: 'boss1', from: 42, to: 46, seats: () => 2, boss: true },
  { name: 'boss2', from: 46, to: 50, seats: (cap) => bossSeats(0.5, cap), boss: true },
  { name: 'boss3', from: 50, to: 56, seats: (cap) => cap, boss: true },
];
const FINAL_AT = 57;
const TAIL_S = 3;
const SAMPLE_RATE = 44100;
const VOICES: readonly VoiceId[] = ['soft', 'hard', 'treasure', 'air', 'sneak', 'heavy'];
const SPLAT_EVERY_S = 0.8;
const CLIP = 0.999;
/** A phone speaker's high-pass, Hz. */
const PHONE_HZ = 250;
const DECIMALS = 1000;

export interface CarnivalReading {
  readonly id: string;
  readonly seats: number;
  readonly cap: number;
  /** RMS of each window, then the last blow's. */
  readonly rms: Readonly<Record<string, number>>;
  /** The same, as the band bus's level for that many players makes it (`bandTrim`). */
  readonly rmsTrimmed: Readonly<Record<string, number>>;
  readonly peak: number;
  readonly clipped: number;
  /** The boss's drums alone: their level, and the share of it that is left after a 250 Hz high-pass. */
  readonly bossDrumRms: number;
  readonly bossDrumPhoneShare: number;
}

const round = (v: number): number => Math.round(v * DECIMALS) / DECIMALS;

function rmsOf(data: Float32Array, from: number, to: number): number {
  let sum = 0;
  const a = Math.max(0, Math.floor(from * SAMPLE_RATE));
  const b = Math.min(data.length, Math.floor(to * SAMPLE_RATE));
  for (let i = a; i < b; i++) sum += (data[i] ?? 0) ** 2;
  return Math.sqrt(sum / Math.max(1, b - a));
}

/** A one-pole high-pass over the buffer: what a phone's speaker lets through of the low end, roughly. */
function highPass(data: Float32Array): Float32Array {
  const out = new Float32Array(data.length);
  const rc = 1 / (2 * Math.PI * PHONE_HZ);
  const k = rc / (rc + 1 / SAMPLE_RATE);
  let prevIn = 0;
  let prevOut = 0;
  for (let i = 0; i < data.length; i++) {
    const x = data[i] ?? 0;
    prevOut = k * (prevOut + x - prevIn);
    prevIn = x;
    out[i] = prevOut;
  }
  return out;
}

async function render(
  id: string,
  drumsOnly: boolean,
): Promise<{ data: Float32Array; seats: number; cap: number; peak: number; clipped: number }> {
  const score = resolveScore(id);
  const plan = seatPlan(score.lineup.length, false);
  const conductor = new Conductor(score, createCompositePlayer(), plan.total);
  const seconds = FINAL_AT + TAIL_S;
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  const graph = new OrchestraGraph(ctx, ctx.destination, resolveRoom(score));
  graph.setFx(score.fx, conductor.stepSeconds);
  for (let seat = 0; seat < conductor.seatCount; seat++) {
    const pan = conductor.seatCount > 1 ? (seat / (conductor.seatCount - 1)) * 2 - 1 : 0;
    graph.channel(
      seatChannel(seat),
      pan,
      1,
      conductor.seatDrive(seat),
      conductor.seatRoute(seat),
      conductor.seatTremolo(seat),
    );
  }
  const stepOf = (t: number): number => Math.floor(t / conductor.stepSeconds);
  const tones = new SplatTones();
  const totalSteps = stepOf(FINAL_AT) + 1;
  for (let step = 0; step < totalSteps && !drumsOnly; step++) {
    const t = step * conductor.stepSeconds;
    const w = WINDOWS.find((x) => t >= x.from && t < x.to);
    const playing = w ? w.seats(plan.cap) : plan.cap;
    const charges = Array.from({ length: conductor.seatCount }, (_, i) => (i < playing ? 0.8 : 0));
    graph.setArc(w?.name === 'boss3' ? 0.75 : Math.min(0.6, (playing / plan.total) * 0.75));
    conductor.scheduleStep(
      ctx,
      graph,
      step,
      conductor.timeOfStep(step, 0),
      { charges, frenzy: false, finale: w?.name === 'boss3' },
      () => undefined,
    );
  }
  // Splats on the grid, and the boss's drums.
  let n = 0;
  for (let t = 0.5; t < FINAL_AT - 1; t += SPLAT_EVERY_S) {
    const w = WINDOWS.find((x) => t >= x.from && t < x.to);
    const step = stepOf(t) + 1;
    const time = splatTime(
      t,
      conductor.timeOfStep(step - 1, 0),
      conductor.timeOfStep(step, 0),
      conductor.stepSeconds,
    );
    if (w?.boss) {
      const kind = n % 3 === 0 ? 'body' : n % 3 === 1 ? 'weak' : 'muted';
      const share = 1 - (t - 42) / 14;
      const tone = BOSS_VOICE.tones[Math.min(3, Math.floor((1 - share) * 4))] ?? 0;
      playBossHit(
        conductor,
        ctx,
        graph,
        { step, time },
        { kind, tone, crash: kind === 'weak' && n % 12 === 1 },
      );
    } else if (!drumsOnly) {
      const next = tones.next(t * 1000, SPRAY_CONTOUR);
      playSplat(conductor, ctx, graph, {
        voice: VOICES[n % VOICES.length] ?? 'soft',
        tone: next.tone,
        top: next.top,
        step,
        time,
        size: 130,
        wind: null,
      });
    }
    n++;
  }
  if (!drumsOnly)
    playClosingChord(
      conductor,
      ctx,
      graph,
      stepOf(FINAL_AT),
      conductor.timeOfStep(stepOf(FINAL_AT), 0),
    );
  const buffer = await ctx.startRendering();
  const data = buffer.getChannelData(0);
  let peak = 0;
  let clipped = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++)
    for (const s of buffer.getChannelData(c)) {
      peak = Math.max(peak, Math.abs(s));
      if (Math.abs(s) >= CLIP) clipped++;
    }
  return {
    data,
    seats: conductor.seatCount,
    cap: plan.cap,
    peak,
    clipped: clipped / (buffer.length * buffer.numberOfChannels),
  };
}

/** Renders each world's scripted minute (every world unless ids are given). */
export type RenderCarnival = (ids?: readonly string[]) => Promise<CarnivalReading[]>;
export const renderCarnival: RenderCarnival = async (ids) => {
  await sampleBank.load();
  const out: CarnivalReading[] = [];
  for (const id of ids ?? SCORES.map((s) => s.id)) {
    const full = await render(id, false);
    const drums = await render(id, true);
    const rms: Record<string, number> = {};
    for (const w of WINDOWS) rms[w.name] = round(rmsOf(full.data, w.from + 0.5, w.to));
    rms.final = round(rmsOf(full.data, FINAL_AT, FINAL_AT + TAIL_S));
    const rmsTrimmed: Record<string, number> = {};
    for (const w of WINDOWS)
      rmsTrimmed[w.name] = round((rms[w.name] ?? 0) * bandTrim(w.seats(full.cap), full.cap, false));
    rmsTrimmed.final = round((rms.final ?? 0) * bandTrim(full.cap, full.cap, false));
    const raw = rmsOf(drums.data, 42, 56);
    const hp = rmsOf(highPass(drums.data), 42, 56);
    out.push({
      id,
      seats: full.seats,
      cap: full.cap,
      rms,
      rmsTrimmed,
      peak: round(full.peak),
      clipped: round(full.clipped),
      bossDrumRms: round(raw),
      bossDrumPhoneShare: round(hp / Math.max(1e-9, raw)),
    });
  }
  return out;
};

declare global {
  interface Window {
    /** Dev-only: renders a world's Carnival music (band growth, splats, boss drums, last blow) offline and reads the levels. */
    __renderCarnival?: RenderCarnival;
  }
}
window.__renderCarnival = renderCarnival;

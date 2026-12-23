/**
 * Dev-only: renders a world's Carnival music offline and measures it (`window.__renderCarnival()`).
 * A scripted world (`carnivalRenderScript.ts`): the band grows as the player splashes, a heart is lost
 * (the band under water), the boss is a drum duet in three phases, the last blow, the cage (a heartbeat
 * under a muffled band, the singer pleading), the burst into the world's Splash Frenzy with the singer
 * carrying the tune home onto the closing chord, and the roll-call. Reads each stretch's level, the
 * loudest sample, the share at the ceiling, the tutti against the waves and the boss, and how much of the
 * boss's drums and of the cage's heartbeat survive a phone speaker's high-pass. It measures; it cannot hear.
 */

import { Conductor, seatChannel } from '../audio/orchestra/Conductor';
import { OrchestraGraph, resolveRoom } from '../audio/orchestra/OrchestraGraph';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { createCompositePlayer } from '../audio/orchestra/synth/SynthPlayer';
import { resolveScore, SCORES } from '../audio/scores';
import { seatPlan } from '../scenes/carnival/music/musicRules';
import {
  BURST_AT,
  CAGE_FROM,
  HURT_AT,
  RENDER_END,
  ROLL_CALL_AT,
  WINDOWS,
  cadenceTime,
  scheduleWorld,
} from './carnivalRenderScript';
// The hits' own level check rides along: `window.__renderHits()`.
import './renderHits';

const SAMPLE_RATE = 44100;
const CLIP = 0.999;
/** A phone speaker's high-pass, Hz. */
const PHONE_HZ = 250;
const DECIMALS = 1000;
/** The stretch read for the band under water after a heart is lost, seconds after it. */
const HURT_WINDOW = [0.06, 0.32] as const;
/** The roll-call's stretch, seconds. */
const ROLL_CALL_SECONDS = 1.6;

export interface CarnivalReading {
  readonly id: string;
  readonly seats: number;
  readonly cap: number;
  /** RMS of each stretch (with the band's own level, as the game sets it). */
  readonly rms: Readonly<Record<string, number>>;
  /** The band under water after a lost heart, against the same band just before it, dB. */
  readonly hurtDipDb: number;
  /** The burst's tutti against the first wave and against the boss's last phase, dB. */
  readonly tuttiOverWave1Db: number;
  readonly tuttiOverBossDb: number;
  readonly peak: number;
  /** The loudest sample of each stretch. */
  readonly peaks: Readonly<Record<string, number>>;
  readonly clipped: number;
  /** The boss's drums alone, and the cage's heartbeat alone: their level, and the share of it left after a 250 Hz high-pass. */
  readonly bossDrumRms: number;
  readonly bossDrumPhoneShare: number;
  readonly heartRms: number;
  readonly heartPhoneShare: number;
}

const round = (v: number): number => Math.round(v * DECIMALS) / DECIMALS;
const db = (a: number, b: number): number =>
  round(20 * Math.log10(Math.max(1e-9, a) / Math.max(1e-9, b)));

function peakOf(data: Float32Array, from: number, to: number): number {
  let peak = 0;
  const b = Math.min(data.length, Math.floor(to * SAMPLE_RATE));
  for (let i = Math.max(0, Math.floor(from * SAMPLE_RATE)); i < b; i++)
    peak = Math.max(peak, Math.abs(data[i] ?? 0));
  return peak;
}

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
): Promise<{
  data: Float32Array;
  seats: number;
  cap: number;
  peak: number;
  clipped: number;
  cadence: number;
}> {
  const score = resolveScore(id);
  const plan = seatPlan(score.lineup.length, false);
  const conductor = new Conductor(score, createCompositePlayer(), plan.total);
  const ctx = new OfflineAudioContext(2, Math.ceil(RENDER_END * SAMPLE_RATE), SAMPLE_RATE);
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
  scheduleWorld({ ctx, graph, conductor, cap: plan.cap, placeId: id }, drumsOnly);
  const buffer = await ctx.startRendering();
  let peak = 0;
  let clipped = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++)
    for (const s of buffer.getChannelData(c)) {
      peak = Math.max(peak, Math.abs(s));
      if (Math.abs(s) >= CLIP) clipped++;
    }
  return {
    data: buffer.getChannelData(0),
    seats: conductor.seatCount,
    cap: plan.cap,
    peak,
    clipped: clipped / (buffer.length * buffer.numberOfChannels),
    cadence: cadenceTime(conductor).time,
  };
}

/** Renders each world's scripted Carnival (every world unless ids are given). */
export type RenderCarnival = (ids?: readonly string[]) => Promise<CarnivalReading[]>;
export const renderCarnival: RenderCarnival = async (ids) => {
  await sampleBank.load();
  const out: CarnivalReading[] = [];
  for (const id of ids ?? SCORES.map((s) => s.id)) {
    const full = await render(id, false);
    const drums = await render(id, true);
    const d = full.data;
    const rms: Record<string, number> = {};
    for (const w of WINDOWS) rms[w.name] = round(rmsOf(d, w.from + 0.5, w.to));
    rms.cage = round(rmsOf(d, CAGE_FROM + 0.8, BURST_AT));
    rms.burst = round(rmsOf(d, BURST_AT + 0.3, full.cadence));
    rms.final = round(rmsOf(d, full.cadence, full.cadence + 1.2));
    rms.rollCall = round(rmsOf(d, ROLL_CALL_AT, ROLL_CALL_AT + ROLL_CALL_SECONDS));
    const peaks: Record<string, number> = {};
    for (const w of WINDOWS) peaks[w.name] = round(peakOf(d, w.from, w.to));
    peaks.cage = round(peakOf(d, CAGE_FROM, BURST_AT));
    peaks.burst = round(peakOf(d, BURST_AT, full.cadence));
    peaks.final = round(peakOf(d, full.cadence, ROLL_CALL_AT));
    peaks.rollCall = round(peakOf(d, ROLL_CALL_AT, RENDER_END));
    const before = rmsOf(d, HURT_AT - 1.2, HURT_AT - 0.1);
    const under = rmsOf(d, HURT_AT + HURT_WINDOW[0], HURT_AT + HURT_WINDOW[1]);
    const bossRaw = rmsOf(drums.data, 42, 56);
    const heartRaw = rmsOf(drums.data, CAGE_FROM, BURST_AT);
    const hp = highPass(drums.data);
    out.push({
      id,
      seats: full.seats,
      cap: full.cap,
      rms,
      hurtDipDb: db(under, before),
      tuttiOverWave1Db: db(rms.burst ?? 0, rms.wave1 ?? 0),
      tuttiOverBossDb: db(rms.burst ?? 0, rms.boss3 ?? 0),
      peak: round(full.peak),
      peaks,
      clipped: round(full.clipped),
      bossDrumRms: round(bossRaw),
      bossDrumPhoneShare: round(rmsOf(hp, 42, 56) / Math.max(1e-9, bossRaw)),
      heartRms: round(heartRaw),
      heartPhoneShare: round(rmsOf(hp, CAGE_FROM, BURST_AT) / Math.max(1e-9, heartRaw)),
    });
  }
  return out;
};

declare global {
  interface Window {
    /** Dev-only: renders a world's Carnival music (band growth, a hurt, boss drums, the cage, the burst, the roll-call) offline and reads the levels. */
    __renderCarnival?: RenderCarnival;
  }
}
window.__renderCarnival = renderCarnival;

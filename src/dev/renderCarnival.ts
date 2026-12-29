/**
 * Dev-only: renders a world's Carnival music offline and measures it (`window.__renderCarnival()`), from the
 * scripted world of `carnivalRenderScript.ts` (docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md), at the speakers: the band
 * and the impacts meet at the master's 0.65 as in the game, so every level is what is heard. It renders the whole
 * world and then its parts apart (the band alone, the player's notes alone, the impacts alone, the boss's drums
 * and the cage's heartbeat alone) and reads each stretch's level, how far each splash's note stands above the
 * band and against its impact in the moment after it, the longest wait from a splash to its note, how much the
 * band grows while the player plays and how much it thins when they stop, the tutti against the full band, the
 * loudest sample, and how much survives a phone speaker's high-pass. It measures; it cannot hear.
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
  cadenceTime,
  scheduleWorld,
  windowsOf,
  type RenderPass,
} from './carnivalRenderScript';
import { BOSS_FROM, RENDER_END, ROLL_CALL_AT } from './carnivalRenderClimax';
import type { Splash } from './carnivalRenderPlayer';
// The hits' own level check rides along: `window.__renderHits()`.
import './renderHits';
// The engines' release sounds against the twang: `window.__renderEngineSounds()`.
import './renderEngineSounds';
// The Garden's extra sound: `window.__renderGarden()`.
import './renderGarden';
import './gardenAudioDebug';

const SAMPLE_RATE = 44100;
const CLIP = 0.999;
/** A phone speaker's high-pass, Hz. */
const PHONE_HZ = 250;
const DECIMALS = 1000;
/** The moment after a splash its note is read over, s. */
const NOTE_WINDOW_S = 0.3;
const ROLL_CALL_SECONDS = 1.6;
/** The master's gain in the game (`AudioBus`), which the band and the impacts share. */
const MASTER = 0.65;
const HURT_WINDOW = [0.06, 0.32] as const;

export interface CarnivalReading {
  readonly id: string;
  readonly seats: number;
  readonly cap: number;
  /** RMS of each stretch: the whole world, and its parts apart. */
  readonly rms: Readonly<Record<string, number>>;
  readonly band: Readonly<Record<string, number>>;
  /** The band alone through a phone speaker's high-pass. */
  readonly bandPhone: Readonly<Record<string, number>>;
  readonly notes: Readonly<Record<string, number>>;
  readonly hits: Readonly<Record<string, number>>;
  /** Each splash's note against the band, and against its own impact, in the moment after it (mean, dB). */
  readonly noteOverBandDb: number;
  readonly noteOverHitDb: number;
  /** The longest wait from a splash to its note, ms. */
  readonly noteWaitMs: number;
  /** The band once it is full against its first five splashes, and when the player has stopped against just before (dB). */
  readonly buildDb: number;
  readonly idleDropDb: number;
  /** The burst's tutti against the full band of the waves and against the boss's last phase, dB. */
  readonly tuttiOverFullDb: number;
  readonly tuttiOverBossDb: number;
  readonly hurtDipDb: number;
  /** The loudest sample of the whole mix at the speakers (after the master's 0.65, as in the game), and of the band alone before the master (its own limiter's output). */
  readonly peak: number;
  readonly bandPeakPreMaster: number;
  readonly peaks: Readonly<Record<string, number>>;
  readonly clipped: number;
  /** The share of the notes, the boss's drums and the cage's heartbeat left after a 250 Hz high-pass. */
  readonly notesPhoneShare: number;
  readonly bossDrumRms: number;
  readonly bossDrumPhoneShare: number;
  readonly heartRms: number;
  readonly heartPhoneShare: number;
}

const round = (v: number): number => Math.round(v * DECIMALS) / DECIMALS;
const db = (a: number, b: number): number =>
  round(20 * Math.log10(Math.max(1e-9, a) / Math.max(1e-9, b)));

function span(data: Float32Array, from: number, to: number): [number, number] {
  return [
    Math.max(0, Math.floor(from * SAMPLE_RATE)),
    Math.min(data.length, Math.floor(to * SAMPLE_RATE)),
  ];
}

function rmsOf(data: Float32Array, from: number, to: number): number {
  const [a, b] = span(data, from, to);
  let sum = 0;
  for (let i = a; i < b; i++) sum += (data[i] ?? 0) ** 2;
  return Math.sqrt(sum / Math.max(1, b - a));
}

function peakOf(data: Float32Array, from: number, to: number): number {
  const [a, b] = span(data, from, to);
  let peak = 0;
  for (let i = a; i < b; i++) peak = Math.max(peak, Math.abs(data[i] ?? 0));
  return peak;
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

interface Rendered {
  readonly data: Float32Array;
  readonly splashes: readonly Splash[];
  readonly peak: number;
  readonly clipped: number;
}

async function render(id: string, pass: RenderPass): Promise<Rendered> {
  const score = resolveScore(id);
  const plan = seatPlan(score.lineup.length, false);
  const player = createCompositePlayer();
  const conductor = new Conductor(score, player, plan.total);
  const ctx = new OfflineAudioContext(2, Math.ceil(RENDER_END * SAMPLE_RATE), SAMPLE_RATE);
  const master = ctx.createGain();
  master.gain.value = MASTER;
  master.connect(ctx.destination);
  const graph = new OrchestraGraph(ctx, master, resolveRoom(score));
  const silent = ctx.createGain();
  silent.gain.value = 0;
  silent.connect(ctx.destination);
  const mutedGraph = new OrchestraGraph(ctx, silent, resolveRoom(score));
  for (const g of [graph, mutedGraph]) {
    g.setFx(score.fx, conductor.stepSeconds);
    for (let seat = 0; seat < conductor.seatCount; seat++) {
      const pan = conductor.seatCount > 1 ? (seat / (conductor.seatCount - 1)) * 2 - 1 : 0;
      g.channel(seatChannel(seat), pan, 1, conductor.seatDrive(seat), conductor.seatRoute(seat));
    }
  }
  const splashes = scheduleWorld(
    { ctx, graph, mutedGraph, conductor, player, hitsOut: master, placeId: id },
    pass,
  );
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
    splashes,
    peak,
    clipped: clipped / (buffer.length * buffer.numberOfChannels),
  };
}

/** Each stretch's RMS of `data`. */
function stretches(
  data: Float32Array,
  windows: Record<string, readonly [number, number]>,
  cadence: number,
) {
  const out: Record<string, number> = {};
  for (const [name, [a, b]] of Object.entries(windows)) out[name] = round(rmsOf(data, a, b));
  out.cage = round(rmsOf(data, CAGE_FROM + 0.8, BURST_AT));
  out.burst = round(rmsOf(data, BURST_AT + 0.3, cadence));
  out.final = round(rmsOf(data, cadence, cadence + 1.2));
  out.rollCall = round(rmsOf(data, ROLL_CALL_AT, ROLL_CALL_AT + ROLL_CALL_SECONDS));
  return out;
}

/** The mean, over the splashes, of `a` against `b` (dB) in the moment after each note. */
function perNote(splashes: readonly Splash[], a: Float32Array, b: Float32Array): number {
  const sounded = splashes.filter((s) => s.midi !== null);
  if (sounded.length === 0) return -99;
  const total = sounded.reduce((sum, s) => {
    const to = s.noteAt + NOTE_WINDOW_S;
    return sum + db(rmsOf(a, s.noteAt, to), rmsOf(b, s.noteAt, to));
  }, 0);
  return round(total / sounded.length);
}

/** Renders each world's scripted Carnival (every world unless ids are given). */
export type RenderCarnival = (ids?: readonly string[]) => Promise<CarnivalReading[]>;
export const renderCarnival: RenderCarnival = async (ids) => {
  await sampleBank.load();
  const out: CarnivalReading[] = [];
  for (const id of ids ?? SCORES.map((s) => s.id)) {
    const full = await render(id, 'full');
    const band = await render(id, 'band');
    const notes = await render(id, 'notes');
    const hits = await render(id, 'hits');
    const drums = await render(id, 'drums');
    const score = resolveScore(id);
    const plan = seatPlan(score.lineup.length, false);
    const cadence = cadenceTime(new Conductor(score, createCompositePlayer(), plan.total)).time;
    const w = windowsOf(full.splashes);
    const rms = stretches(full.data, w, cadence);
    const bandRms = stretches(band.data, w, cadence);
    const peaks: Record<string, number> = {};
    for (const [name, [a, b]] of Object.entries(w)) peaks[name] = round(peakOf(full.data, a, b));
    peaks.burst = round(peakOf(full.data, BURST_AT, cadence));
    const notesHp = highPass(notes.data);
    const drumsHp = highPass(drums.data);
    const bossRaw = rmsOf(drums.data, BOSS_FROM, 56);
    const heartRaw = rmsOf(drums.data, CAGE_FROM, BURST_AT);
    const notesRaw = rmsOf(notes.data, 4, BOSS_FROM);
    out.push({
      id,
      seats: plan.total,
      cap: plan.cap,
      rms,
      band: bandRms,
      bandPhone: stretches(highPass(band.data), w, cadence),
      notes: stretches(notes.data, w, cadence),
      hits: stretches(hits.data, w, cadence),
      noteOverBandDb: perNote(full.splashes, notes.data, band.data),
      noteOverHitDb: perNote(full.splashes, notes.data, hits.data),
      noteWaitMs: Math.round(Math.max(...full.splashes.map((s) => s.noteAt - s.at)) * 1000),
      buildDb: db(bandRms.full ?? 0, bandRms.first5 ?? 0),
      idleDropDb: db(bandRms.idle2 ?? 0, bandRms.beforeIdle ?? 0),
      tuttiOverFullDb: db(rms.burst ?? 0, rms.full ?? 0),
      tuttiOverBossDb: db(rms.burst ?? 0, rms.boss3 ?? 0),
      hurtDipDb: db(
        rmsOf(band.data, HURT_AT + HURT_WINDOW[0], HURT_AT + HURT_WINDOW[1]),
        rmsOf(band.data, HURT_AT - 1.2, HURT_AT - 0.1),
      ),
      peak: round(full.peak),
      bandPeakPreMaster: round(band.peak / MASTER),
      peaks,
      clipped: round(full.clipped),
      notesPhoneShare: round(rmsOf(notesHp, 4, BOSS_FROM) / Math.max(1e-9, notesRaw)),
      bossDrumRms: round(bossRaw),
      bossDrumPhoneShare: round(rmsOf(drumsHp, BOSS_FROM, 56) / Math.max(1e-9, bossRaw)),
      heartRms: round(heartRaw),
      heartPhoneShare: round(rmsOf(drumsHp, CAGE_FROM, BURST_AT) / Math.max(1e-9, heartRaw)),
    });
  }
  return out;
};

declare global {
  interface Window {
    /** Dev-only: renders a world's Carnival music (the player's tune, the band they build, the boss, the cage, the burst) offline and reads the levels. */
    __renderCarnival?: RenderCarnival;
  }
}
window.__renderCarnival = renderCarnival;

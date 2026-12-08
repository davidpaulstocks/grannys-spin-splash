/**
 * Dev-only: renders eight bars of a venue's full band while one musician is
 * brought in at the third bar (`window.__renderEntrance(worldId)`), with and
 * without the entrance, and reads the levels so the lift can be seen as
 * numbers: the peak and clipping of the whole mix, and the RMS of the bar
 * before and the bar of the entrance for the whole mix and for that
 * musician's own channels alone. It says nothing about how it sounds.
 */

import { Conductor, seatChannel, sprayChannel } from '../audio/orchestra/Conductor';
import { busyScale, playingShare } from '../audio/orchestra/entrance';
import { EntranceDirector } from '../audio/orchestra/EntranceDirector';
import { OrchestraGraph, resolveRoom } from '../audio/orchestra/OrchestraGraph';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { createCompositePlayer } from '../audio/orchestra/synth/SynthPlayer';
import { resolveScore } from '../audio/scores';

/** What one world's entrance measured. */
export interface EntranceReading {
  readonly id: string;
  readonly band: number;
  /** The seat brought in. */
  readonly seat: number;
  /** The loudest sample of the whole mix with the entrance, and the share at the ceiling. */
  readonly peak: number;
  readonly clipped: number;
  /** RMS of the bar before the entrance (the seat is silent), the entrance bar, and that bar with no entrance at all. */
  readonly mix: { readonly before: number; readonly entrance: number; readonly without: number };
  readonly seatAlone: {
    readonly before: number;
    readonly entrance: number;
    readonly without: number;
  };
  /** The entrance bar against the same bar without an entrance, in decibels. */
  readonly mixLiftDb: number;
  readonly seatLiftDb: number;
}

export type RenderEntrance = (worldId: string) => Promise<EntranceReading>;

const SAMPLE_RATE = 44100;
const BARS = 8;
/** The bar (counting from 0) in which the musician comes in. */
const ENTRANCE_BAR = 2;
const TAIL_SECONDS = 2;
const CLIP_CEILING = 0.999;
const DECIMALS = 1000;
const DB_PER_DECADE = 20;

function round(value: number): number {
  return Math.round(value * DECIMALS) / DECIMALS;
}

/** Root mean square of `data` between two times. */
function rms(data: Float32Array, from: number, to: number): number {
  const start = Math.floor(from * SAMPLE_RATE);
  const end = Math.min(data.length, Math.floor(to * SAMPLE_RATE));
  let sum = 0;
  for (let i = start; i < end; i++) sum += (data[i] ?? 0) ** 2;
  return Math.sqrt(sum / Math.max(1, end - start));
}

interface Pass {
  readonly left: Float32Array;
  readonly peak: number;
  readonly clipped: number;
}

/** One render: the full band, the musician at `seat` silent until the entrance bar, with or without an entrance, the whole mix or that musician's channels alone. */
async function renderPass(
  worldId: string,
  seat: number,
  options: { entrance: boolean; solo: boolean },
): Promise<Pass & { band: number; barSeconds: number }> {
  const score = resolveScore(worldId);
  const conductor = new Conductor(score, createCompositePlayer());
  const { stepsPerBar } = conductor.metre;
  const barSeconds = stepsPerBar * conductor.stepSeconds;
  const ctx = new OfflineAudioContext(
    2,
    Math.ceil((barSeconds * BARS + TAIL_SECONDS) * SAMPLE_RATE),
    SAMPLE_RATE,
  );
  const real = new OrchestraGraph(ctx, ctx.destination, resolveRoom(score));
  real.setFx(score.fx, conductor.stepSeconds);
  const keep = new Set([seatChannel(seat), sprayChannel(seat)]);
  // Solo: every channel but the musician's goes to a gain nothing listens to.
  const graph = options.solo
    ? (new Proxy(real, {
        get: (target, key) => {
          if (key !== 'channel') {
            const value = Reflect.get(target, key) as unknown;
            return typeof value === 'function' ? value.bind(target) : value;
          }
          return (
            id: string,
            ...rest: Parameters<OrchestraGraph['channel']> extends [string, ...infer R] ? R : never
          ) => (keep.has(id) ? target.channel(id, ...rest) : ctx.createGain());
        },
      }) as OrchestraGraph)
    : real;
  const count = conductor.seatCount;
  for (let index = 0; index < count; index++) {
    const pan = count > 1 ? (index / (count - 1)) * 2 - 1 : 0;
    graph.channel(
      seatChannel(index),
      pan,
      1,
      conductor.seatDrive(index),
      conductor.seatRoute(index),
      conductor.seatTremolo(index),
    );
  }
  graph.setArc(0.5);
  const entranceStep = ENTRANCE_BAR * stepsPerBar;
  for (let step = 0; step < BARS * stepsPerBar; step++) {
    const charges = Array.from({ length: count }, (_, index) =>
      options.solo && index !== seat ? 0 : index === seat && step < entranceStep ? 0 : 1,
    );
    const time = conductor.timeOfStep(step, 0);
    conductor.scheduleStep(ctx, graph, step, time, { charges, frenzy: false, finale: false });
  }
  if (options.entrance) {
    const director = new EntranceDirector();
    director.reset(0, conductor.metre.beatSeconds);
    const others = Array.from({ length: count }, (_, index) => (index === seat ? 0 : 1));
    const busy = busyScale(playingShare(others));
    const time = conductor.timeOfStep(entranceStep, 0);
    director.arrive(ctx, graph, conductor, { seat, kind: 'in', step: entranceStep, time, busy });
  }
  const buffer = await ctx.startRendering();
  let peak = 0;
  let clipped = 0;
  let total = 0;
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    for (const sample of buffer.getChannelData(channel)) {
      const level = Math.abs(sample);
      peak = Math.max(peak, level);
      if (level >= CLIP_CEILING) clipped++;
      total++;
    }
  }
  return {
    left: buffer.getChannelData(0),
    peak,
    clipped: clipped / Math.max(1, total),
    band: count,
    barSeconds,
  };
}

function decibels(louder: number, quieter: number): number {
  return DB_PER_DECADE * Math.log10(Math.max(louder, 1e-9) / Math.max(quieter, 1e-9));
}

/** Brings one musician into the full band at the third bar and reads the levels (see the file header). */
export const renderEntrance: RenderEntrance = async (worldId) => {
  await sampleBank.load();
  const count = new Conductor(resolveScore(worldId), createCompositePlayer()).seatCount;
  const seat = Math.floor(count / 2);
  const withMix = await renderPass(worldId, seat, { entrance: true, solo: false });
  const withoutMix = await renderPass(worldId, seat, { entrance: false, solo: false });
  const withSeat = await renderPass(worldId, seat, { entrance: true, solo: true });
  const withoutSeat = await renderPass(worldId, seat, { entrance: false, solo: true });
  const bar = withMix.barSeconds;
  const read = (pass: Pass) => ({
    before: rms(pass.left, (ENTRANCE_BAR - 1) * bar, ENTRANCE_BAR * bar),
    entrance: rms(pass.left, ENTRANCE_BAR * bar, (ENTRANCE_BAR + 1) * bar),
  });
  const mix = { ...read(withMix), without: read(withoutMix).entrance };
  const alone = { ...read(withSeat), without: read(withoutSeat).entrance };
  const rounded = (r: typeof mix) => ({
    before: round(r.before),
    entrance: round(r.entrance),
    without: round(r.without),
  });
  return {
    id: worldId,
    band: withMix.band,
    seat,
    peak: round(withMix.peak),
    clipped: round(withMix.clipped),
    mix: rounded(mix),
    seatAlone: rounded(alone),
    mixLiftDb: round(decibels(mix.entrance, mix.without)),
    seatLiftDb: round(decibels(alone.entrance, alone.without)),
  };
};

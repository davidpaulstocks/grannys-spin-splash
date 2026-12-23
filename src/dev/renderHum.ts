/**
 * Dev-only: renders a show's pale opening offline and measures it (`window.__renderHum(['garden', ...])`).
 * The place's bed and, over it, the hum of its tune (`HumDirector`) are played through its eight-bar form
 * with nobody playing, through the same signal path the game uses, and the loudest sample, the average
 * level and the share of samples at the ceiling are read off, as `renderBand.ts` does for a whole band.
 * Compare the average with the Garden's opening four (about 0.143): the pale opening is meant to sit at a
 * quarter to a third of it.
 */

import { Conductor } from '../audio/orchestra/Conductor';
import { HumDirector } from '../audio/orchestra/HumDirector';
import { OrchestraGraph, resolveRoom } from '../audio/orchestra/OrchestraGraph';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { BARS_PER_FORM } from '../audio/orchestra/score.types';
import { createCompositePlayer } from '../audio/orchestra/synth/SynthPlayer';
import { resolveScore } from '../audio/scores';
import type { InstrumentId } from '../audio/orchestra/score.types';
import type { BandReading } from './renderBand';

/** The hum's own settings (the Carnival hums on a held "ooh", lifted on a handheld). */
export interface HumLook {
  readonly voice?: InstrumentId;
  readonly holdNotes?: boolean;
  readonly boost?: number;
}
export type RenderHum = (ids?: readonly string[], look?: HumLook) => Promise<BandReading[]>;

const SAMPLE_RATE = 44100;
const TAIL_SECONDS = 2;
const CLIP_CEILING = 0.999;
const DECIMALS = 1000;
/** The places read by default: the ones the owner asked about. */
const DEFAULT_IDS = ['garden', 'ship', 'space', 'finale'];

/** Rounds to three places. */
function round(value: number): number {
  return Math.round(value * DECIMALS) / DECIMALS;
}

async function render(id: string, look: HumLook): Promise<BandReading> {
  const score = resolveScore(id);
  const player = createCompositePlayer();
  const conductor = new Conductor(score, player);
  const steps = conductor.metre.stepsPerBar * BARS_PER_FORM;
  const seconds = steps * conductor.stepSeconds + TAIL_SECONDS;
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  const graph = new OrchestraGraph(ctx, ctx.destination, resolveRoom(score));
  graph.setFx(score.fx, conductor.stepSeconds);
  graph.setArc(0);
  const hum = new HumDirector(player);
  hum.enabled = true;
  Object.assign(hum, look);
  hum.reset(graph, conductor, ctx);
  graph.setLevel('hum', 1);
  // The hum's fader opens at once in an offline render (a real one eases in over a moment).
  const silent = new Array<number>(conductor.seatCount).fill(0);
  let notes = 0;
  for (let step = 0; step < steps; step++) {
    const time = conductor.timeOfStep(step, 0);
    conductor.scheduleStep(ctx, graph, step, time, {
      charges: silent,
      frenzy: false,
      finale: false,
    });
    hum.schedule(ctx, conductor, step, time);
    notes++;
  }
  const buffer = await ctx.startRendering();
  let peak = 0;
  let sum = 0;
  let clipped = 0;
  let count = 0;
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (const sample of data) {
      const level = Math.abs(sample);
      if (level > peak) peak = level;
      if (level >= CLIP_CEILING) clipped++;
      sum += sample * sample;
    }
    count += data.length;
  }
  return {
    id,
    band: 0,
    frenzy: false,
    peak: round(peak),
    rms: round(Math.sqrt(sum / Math.max(1, count))),
    clipped: round(clipped / Math.max(1, count)),
    notes,
  };
}

/** Renders each place's pale opening: the bed and the hum of its tune, nobody playing. */
export const renderHum: RenderHum = async (ids, look = {}) => {
  await sampleBank.load();
  const readings: BandReading[] = [];
  for (const id of ids ?? DEFAULT_IDS) readings.push(await render(id, look));
  return readings;
};

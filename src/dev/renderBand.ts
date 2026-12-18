/**
 * Dev-only: renders a venue's band offline and measures it (`window.__renderBands()`).
 *
 * Nobody on the build side can hear the music, so this is the check there is:
 * each band is played through its whole eight-bar form into an offline
 * context, through the same signal path the game uses (its room, the
 * limiter), with every seated musician at full speed, and the loudest
 * sample, the average level and the share of samples at the ceiling are
 * read off. A band far quieter or louder than the Garden's, or one that
 * sits at the ceiling, shows up here. It says nothing about whether the
 * music is any good.
 */

import { CoinLadder, COIN_MIN_GAP_MS, coinScale } from '../audio/orchestra/coinLadder';
import { Conductor, seatChannel } from '../audio/orchestra/Conductor';
import { OrchestraGraph, resolveRoom } from '../audio/orchestra/OrchestraGraph';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { BARS_PER_FORM } from '../audio/orchestra/score.types';
import { playCoinNote } from '../audio/orchestra/setPieces';
import { createCompositePlayer } from '../audio/orchestra/synth/SynthPlayer';
import { resolveScore, SCORES } from '../audio/scores';

/** What one render of one band measured. */
export interface BandReading {
  readonly id: string;
  /** How many musicians were seated. */
  readonly band: number;
  readonly frenzy: boolean;
  /** The loudest sample, 0 to 1. */
  readonly peak: number;
  /** The average level over the form (root mean square). */
  readonly rms: number;
  /** The share of samples at or beyond the ceiling. */
  readonly clipped: number;
  /** Notes scheduled across the form. */
  readonly notes: number;
}

/** `coins` lays a rising run of coin notes (one every quarter second, restarting as in play) over the band. */
export type RenderBands = (ids?: readonly string[], coins?: boolean) => Promise<BandReading[]>;

const SAMPLE_RATE = 44100;
/** Time left after the last bar for the last notes and the room to ring out. */
const TAIL_SECONDS = 2;
const CLIP_CEILING = 0.999;
/** The band sizes read for each venue: the opening four (the smallest that sounds like the band) and the whole band. */
const OPENING_BAND = 4;
const DECIMALS = 1000;

function round(value: number): number {
  return Math.round(value * DECIMALS) / DECIMALS;
}

async function render(
  id: string,
  band: number,
  frenzy: boolean,
  coins: boolean,
): Promise<BandReading> {
  const score = resolveScore(id);
  const conductor = new Conductor(score, createCompositePlayer(), band);
  const steps = conductor.metre.stepsPerBar * BARS_PER_FORM;
  const seconds = steps * conductor.stepSeconds + TAIL_SECONDS;
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE);
  const graph = new OrchestraGraph(ctx, ctx.destination, resolveRoom(score));
  graph.setFx(score.fx, conductor.stepSeconds);
  const charges = new Array<number>(conductor.seatCount).fill(1);
  for (let seat = 0; seat < conductor.seatCount; seat++) {
    // Spread the band across the stage as the wall does, left to right.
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
  graph.setArc(frenzy ? 1 : 0.5);
  let notes = 0;
  for (let step = 0; step < steps; step++) {
    conductor.scheduleStep(
      ctx,
      graph,
      step,
      conductor.timeOfStep(step, 0),
      { charges, frenzy, finale: frenzy },
      () => notes++,
    );
  }
  if (coins) {
    const ladder = new CoinLadder(coinScale(score.tonic, score.mode));
    for (let ms = 0; ms < seconds * 1000 - TAIL_SECONDS * 1000; ms += COIN_MIN_GAP_MS) {
      const midi = ladder.next(ms);
      const step = Math.floor(ms / 1000 / conductor.stepSeconds);
      if (midi !== null) playCoinNote(conductor, ctx, graph, midi, step, ms / 1000);
    }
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
    band: conductor.seatCount,
    frenzy,
    peak: round(peak),
    rms: round(Math.sqrt(sum / Math.max(1, count))),
    clipped: round(clipped / Math.max(1, count)),
    notes,
  };
}

/** Renders each venue's opening four, its whole band and its whole band in Splash Frenzy. Every venue unless ids are given. */
export const renderBands: RenderBands = async (ids, coins = false) => {
  await sampleBank.load();
  const readings: BandReading[] = [];
  for (const id of ids ?? SCORES.map((score) => score.id)) {
    const whole = resolveScore(id).lineup.length;
    readings.push(await render(id, OPENING_BAND, false, coins));
    readings.push(await render(id, whole, false, coins));
    readings.push(await render(id, whole, true, coins));
  }
  return readings;
};

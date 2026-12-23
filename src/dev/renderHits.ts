/**
 * Dev-only: the hits' level against the band, rendered offline (`window.__renderHits()`). A world's
 * whole band plays a few bars (every seat in, the band's trim as the game sets it); a splash lands every
 * half second, every material in turn up a chain; both go through a gain at the master's 0.65 as in the
 * game. It reads the band's loudest sample and its level above 1.5 kHz (what a phone's speaker keeps),
 * each hit's loudest sample in its first 50 ms and its level above 1.5 kHz in its first 20 ms, and the
 * mix's loudest sample. It measures; it cannot hear.
 */

import { HIT_LEVEL } from '../audio/hits/hitVoices.data';
import { highPassed, peakOf, rmsOf } from '../audio/hits/hitSynth';
import { makeHitBuffers, scheduleHit } from '../audio/hits/HitVoicePlayer';
import { Conductor, seatChannel } from '../audio/orchestra/Conductor';
import { OrchestraGraph, resolveRoom } from '../audio/orchestra/OrchestraGraph';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { createCompositePlayer } from '../audio/orchestra/synth/SynthPlayer';
import { resolveScore } from '../audio/scores';
import { planHit } from '../scenes/carnival/hitsound/hitPlan';
import type { HitMaterial } from '../scenes/carnival/hitsound/hitPlan.data';
import { bandTrim, seatPlan } from '../scenes/carnival/music/musicRules';

const RATE = 44100;
const SECONDS = 8;
const MASTER = 0.65;
const HIT_EVERY_S = 0.5;
const FIRST_HIT_S = 1;
const PHONE_HZ = 1500;
const MATERIALS: readonly HitMaterial[] = ['soft', 'hard', 'treasure', 'air', 'sneak', 'heavy'];
const round = (v: number): number => Math.round(v * 1000) / 1000;
const db = (a: number, b: number): number =>
  round(20 * Math.log10(Math.max(1e-9, a) / Math.max(1e-9, b)));

export interface HitsReading {
  readonly id: string;
  readonly bandPeak: number;
  readonly bandHighRms: number;
  readonly hitPeak: number;
  readonly hitPeakMin: number;
  readonly hitHigh20: number;
  /** The hits' loudest against the band's loudest, dB (within -6 and 0 is the target). */
  readonly hitPeakOverBandDb: number;
  /** The hits' level above 1.5 kHz in their first 20 ms against the band's, dB. */
  readonly hitHighOverBandDb: number;
  readonly mixPeak: number;
  readonly clipped: number;
}

async function renderPart(id: string, band: boolean, hits: boolean): Promise<Float32Array> {
  const score = resolveScore(id);
  const plan = seatPlan(score.lineup.length, false);
  const ctx = new OfflineAudioContext(1, Math.ceil(SECONDS * RATE), RATE);
  const master = ctx.createGain();
  master.gain.value = MASTER;
  master.connect(ctx.destination);
  if (band) {
    const conductor = new Conductor(score, createCompositePlayer(), plan.total);
    const graph = new OrchestraGraph(ctx, master, resolveRoom(score));
    graph.setFx(score.fx, conductor.stepSeconds);
    for (let seat = 0; seat < conductor.seatCount; seat++)
      graph.channel(seatChannel(seat), 0, 1, conductor.seatDrive(seat), conductor.seatRoute(seat));
    graph.duress.trim(bandTrim(plan.cap, plan.cap, 'play'), 0.01, 0);
    const charges = Array.from({ length: conductor.seatCount }, (_, i) => (i < plan.cap ? 0.8 : 0));
    for (let step = 0; conductor.timeOfStep(step, 0) < SECONDS - 0.5; step++)
      conductor.scheduleStep(
        ctx,
        graph,
        step,
        conductor.timeOfStep(step, 0),
        { charges, frenzy: false, finale: false },
        () => undefined,
      );
  }
  if (hits) {
    const buffers = makeHitBuffers(ctx);
    const chord = [43, 47, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91, 95];
    let n = 0;
    for (let t = FIRST_HIT_S; t < SECONDS - 0.6; t += HIT_EVERY_S, n++) {
      const material = MATERIALS[n % MATERIALS.length] ?? 'soft';
      const layers = planHit({
        material,
        size: 140,
        chain: 1 + (n % 6),
        final: true,
        bullseye: false,
        chord,
      });
      scheduleHit(ctx, master, buffers, layers, 0, t, HIT_LEVEL);
    }
  }
  return (await ctx.startRendering()).getChannelData(0);
}

/** Renders each world's band with hits on it (the Garden unless ids are given) and reads the levels. */
export async function renderHits(ids: readonly string[] = ['garden']): Promise<HitsReading[]> {
  await sampleBank.load();
  const out: HitsReading[] = [];
  for (const id of ids) {
    const band = await renderPart(id, true, false);
    const hits = await renderPart(id, false, true);
    const mix = new Float32Array(band.length);
    let clipped = 0;
    for (let i = 0; i < mix.length; i++) {
      mix[i] = (band[i] ?? 0) + (hits[i] ?? 0);
      if (Math.abs(mix[i] ?? 0) >= 0.999) clipped++;
    }
    const hiBand = highPassed(band, RATE, PHONE_HZ);
    const hiHits = highPassed(hits, RATE, PHONE_HZ);
    const peaks: number[] = [];
    const highs: number[] = [];
    for (let t = FIRST_HIT_S; t < SECONDS - 0.6; t += HIT_EVERY_S) {
      const a = Math.round(t * RATE);
      peaks.push(peakOf(hits, a, a + Math.round(0.05 * RATE)));
      highs.push(rmsOf(hiHits, a, a + Math.round(0.02 * RATE)));
    }
    const bandPeak = peakOf(band, Math.round(0.5 * RATE));
    const bandHigh = rmsOf(hiBand, Math.round(0.5 * RATE));
    const hitPeak = Math.max(...peaks);
    const hitHigh = highs.reduce((s, v) => s + v, 0) / Math.max(1, highs.length);
    out.push({
      id,
      bandPeak: round(bandPeak),
      bandHighRms: round(bandHigh),
      hitPeak: round(hitPeak),
      hitPeakMin: round(Math.min(...peaks)),
      hitHigh20: round(hitHigh),
      hitPeakOverBandDb: db(hitPeak, bandPeak),
      hitHighOverBandDb: db(hitHigh, bandHigh),
      mixPeak: round(peakOf(mix)),
      clipped: round(clipped / mix.length),
    });
  }
  return out;
}

declare global {
  interface Window {
    /** Dev-only: the hits' level against a world's band, rendered offline. */
    __renderHits?: typeof renderHits;
  }
}
window.__renderHits = renderHits;

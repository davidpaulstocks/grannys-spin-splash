/**
 * Dev-only: renders every blaster sound family's spray (two seconds) and blast offline
 * (`window.__renderBlasterVoices()`) and reads off peak and RMS, with each family's RMS as a share
 * of the plain water voice's, so the voices can be levelled without ears. Renders are averaged
 * over a few passes because every voice has chance in it. It says nothing about whether a voice
 * sounds good.
 */

import { blastSeconds, playBlast } from '../audio/blasterVoices/BlastShot';
import { makeNoiseSet } from '../audio/blasterVoices/noise';
import { buildSpray } from '../audio/blasterVoices/SprayVoice';
import {
  BLAST_BASE_LEVEL,
  SPRAY_BASE_LEVEL,
  VOICE_FAMILY_IDS,
  VOICES,
} from '../audio/blasterVoices/voices.data';
import type { VoiceFamilyId } from '../audio/blasterVoices/voices.types';

/** What one family measured. */
export interface VoiceReading {
  readonly family: VoiceFamilyId;
  readonly sprayPeak: number;
  readonly sprayRms: number;
  /** The spray's RMS over the plain water spray's. */
  readonly sprayRatio: number;
  readonly blastPeak: number;
  readonly blastRms: number;
  /** The blast's RMS over the plain water blast's. */
  readonly blastRatio: number;
}

export type RenderBlasterVoices = () => Promise<VoiceReading[]>;

const SAMPLE_RATE = 44100;
const SPRAY_SECONDS = 2;
const BLAST_LEAD_SECONDS = 0.05;
const BLAST_TAIL_SECONDS = 0.1;
/** How many passes are averaged. */
const PASSES = 12;
const DECIMALS = 1000;
const TEST_BPM = 120;
/** The first beat of a ticking spray falls this far in, seconds. */
const TEST_BEAT_AT = 0.25;

interface Level {
  peak: number;
  rms: number;
}

const round = (value: number): number => Math.round(value * DECIMALS) / DECIMALS;

function measure(data: Float32Array, from: number, to: number): Level {
  let peak = 0;
  let sum = 0;
  for (let i = from; i < to; i++) {
    const sample = data[i] ?? 0;
    peak = Math.max(peak, Math.abs(sample));
    sum += sample * sample;
  }
  return { peak, rms: Math.sqrt(sum / Math.max(1, to - from)) };
}

async function sprayLevel(family: VoiceFamilyId): Promise<Level> {
  const ctx = new OfflineAudioContext(1, SPRAY_SECONDS * SAMPLE_RATE, SAMPLE_RATE);
  const spec = VOICES[family].spray;
  const chain = buildSpray(ctx, ctx.destination, makeNoiseSet(ctx), spec, {
    bpm: TEST_BPM,
    nextBeatAt: TEST_BEAT_AT,
  });
  chain.output.gain.value = SPRAY_BASE_LEVEL * spec.level;
  const data = (await ctx.startRendering()).getChannelData(0);
  return measure(data, 0, data.length);
}

async function blastLevel(family: VoiceFamilyId): Promise<Level> {
  const spec = VOICES[family].blast;
  const seconds = blastSeconds(spec);
  const ctx = new OfflineAudioContext(
    1,
    Math.ceil((BLAST_LEAD_SECONDS + seconds + BLAST_TAIL_SECONDS) * SAMPLE_RATE),
    SAMPLE_RATE,
  );
  playBlast(
    ctx,
    ctx.destination,
    makeNoiseSet(ctx),
    spec,
    0,
    BLAST_BASE_LEVEL * spec.level,
    BLAST_LEAD_SECONDS,
  );
  const data = (await ctx.startRendering()).getChannelData(0);
  const from = Math.floor(BLAST_LEAD_SECONDS * SAMPLE_RATE);
  return measure(data, from, Math.min(data.length, from + Math.ceil(seconds * SAMPLE_RATE)));
}

async function averaged(run: () => Promise<Level>): Promise<Level> {
  let peak = 0;
  let rms = 0;
  for (let i = 0; i < PASSES; i++) {
    const level = await run();
    peak = Math.max(peak, level.peak);
    rms += level.rms / PASSES;
  }
  return { peak, rms };
}

/** Renders every family's spray and blast and reads its level. */
export const renderBlasterVoices: RenderBlasterVoices = async () => {
  const sprays = new Map<VoiceFamilyId, Level>();
  const blasts = new Map<VoiceFamilyId, Level>();
  for (const family of VOICE_FAMILY_IDS) {
    sprays.set(family, await averaged(() => sprayLevel(family)));
    blasts.set(family, await averaged(() => blastLevel(family)));
  }
  const plainSpray = sprays.get('water')?.rms ?? 1;
  const plainBlast = blasts.get('water')?.rms ?? 1;
  return VOICE_FAMILY_IDS.map((family) => {
    const spray = sprays.get(family) ?? { peak: 0, rms: 0 };
    const blast = blasts.get(family) ?? { peak: 0, rms: 0 };
    return {
      family,
      sprayPeak: round(spray.peak),
      sprayRms: round(spray.rms),
      sprayRatio: round(spray.rms / plainSpray),
      blastPeak: round(blast.peak),
      blastRms: round(blast.rms),
      blastRatio: round(blast.rms / plainBlast),
    };
  });
};

/**
 * Dev-only: the engines' release sounds against the sling's twang, rendered offline
 * (`window.__renderEngineSounds()`). Each engine's release plays at the class of its first launcher in
 * the catalogue, at a full pull, through a gain at the master's 0.65 as in the game; the twang is
 * today's (SFX.playSlingTwang) written as the same synth's recipe. It reads each sound's RMS over its
 * own length and its loudest sample, and their ratio to the twang's. It measures; it cannot hear.
 */

import { CLASS_SOUND, ENGINE_SOUND } from '../audio/engines/engineSounds.data';
import { classed } from '../audio/engines/engineSound';
import { peakOf, rmsOf } from '../audio/hits/hitSynth';
import { buildRecipe } from '../scenes/carnival/ammo/ammoSound';
import type { Recipe } from '../scenes/carnival/ammo/ammoSounds.data';
import type { EngineId } from '../scenes/carnival/launchers/catalog.types';
import { LAUNCHER_CATALOG } from '../scenes/carnival/launchers/catalogRules';

const RATE = 44100;
const MASTER = 0.65;
/** Today's twang at a full pull (SFX.playSlingTwang), as a recipe. */
const TWANG: Recipe = [
  ['triangle', 460, 80, 0.2, 0.14],
  ['sine', 820, 240, 0.09, 0.04],
];
const round = (v: number): number => Math.round(v * 10000) / 10000;

/** How long a recipe sounds, s. */
const lengthOf = (r: Recipe): number =>
  Math.max(...r.map((v) => (v[0] === 'noise' ? v[4] + (v[6] ?? 0) : v[3] + (v[5] ?? 0))));

async function render(r: Recipe, level: number): Promise<{ rms: number; peak: number }> {
  const seconds = lengthOf(r) + 0.05;
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
  const master = ctx.createGain();
  master.gain.value = MASTER;
  master.connect(ctx.destination);
  buildRecipe(ctx, master, r, 0.005, level);
  const out = (await ctx.startRendering()).getChannelData(0);
  return { rms: rmsOf(out), peak: peakOf(out) };
}

export interface EngineSoundReading {
  readonly engine: EngineId | 'twang';
  readonly scale: number;
  readonly rms: number;
  readonly peak: number;
  /** Its RMS against the twang's. */
  readonly vsTwang: number;
  readonly clipped: boolean;
}

/** Renders every engine's release and the twang; logs and returns the table. */
export async function renderEngineSounds(): Promise<EngineSoundReading[]> {
  const twang = await render(TWANG, 1);
  const rows: EngineSoundReading[] = [
    { engine: 'twang', scale: 1, ...twang, vsTwang: 1, clipped: twang.peak >= 1 },
  ];
  for (const engine of Object.keys(ENGINE_SOUND) as EngineId[]) {
    const s = ENGINE_SOUND[engine];
    if (s.release.length === 0) continue;
    const scale = LAUNCHER_CATALOG.find((r) => r.engine === engine)?.scale ?? 1;
    const c = CLASS_SOUND[scale];
    const got = await render(classed(s.release, c.pitch), c.level);
    rows.push({
      engine,
      scale,
      rms: round(got.rms),
      peak: round(got.peak),
      vsTwang: round(got.rms / Math.max(1e-9, twang.rms)),
      clipped: got.peak >= 1,
    });
  }
  console.info('engine sounds', JSON.stringify(rows));
  return rows;
}

declare global {
  interface Window {
    __renderEngineSounds?: () => Promise<EngineSoundReading[]>;
  }
}
if (typeof window !== 'undefined') window.__renderEngineSounds = renderEngineSounds;

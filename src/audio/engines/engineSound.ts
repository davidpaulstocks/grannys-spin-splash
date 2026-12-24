/**
 * Plays the engines' sounds under the `eng` arm (`engineSounds.data.ts`): a charge at each step of the
 * pull, rising, a sound at full, and the release as the shot leaves; through the master bus, as the
 * sling's twang is, so mute and the ads' fade cover them. A bigger machine is lower and louder. The
 * pure parts (`stepsCrossed`, `stepToSound`, `classed`) are unit-tested; with the arm off nothing here plays.
 */

import { audioBus } from '../AudioBus';
import { buildRecipe } from '../../scenes/carnival/ammo/ammoSound';
import type { Hiss, Recipe, Tone } from '../../scenes/carnival/ammo/ammoSounds.data';
import type { EngineId, ScaleClass } from '../../scenes/carnival/launchers/catalog.types';
import { CHARGE_STEPS, CLASS_SOUND, ENGINE_SOUND, STEP_RISE } from './engineSounds.data';

/** The steps of the pull crossed going from `from` to `to` (only rising), as indexes of `CHARGE_STEPS`. */
export function stepsCrossed(from: number, to: number): number[] {
  if (!(to > from)) return [];
  return CHARGE_STEPS.flatMap((s, i) => (from < s && to >= s ? [i] : []));
}

/** The one step to sound going from `from` to `to`: the highest crossed (a quick flick sounds once, not four times at once), or null. */
export function stepToSound(from: number, to: number): number | null {
  return stepsCrossed(from, to).pop() ?? null;
}

/** Recipe `r` with every pitch times `pitch` (a step higher, a bigger machine lower). */
export function classed(r: Recipe, pitch: number): Recipe {
  return r.map((v): Tone | Hiss => {
    if (v[0] === 'noise') {
      const [, band, f0, f1, dur, vol, at = 0] = v;
      return ['noise', band, f0 * pitch, f1 * pitch, dur, vol, at];
    }
    const [wave, f0, f1, dur, vol, at = 0] = v;
    return [wave, f0 * pitch, f1 * pitch, dur, vol, at];
  });
}

function play(r: Recipe, level: number): void {
  if (r.length === 0 || !audioBus.ready) return;
  const ctx = audioBus.context;
  const master = audioBus.master;
  if (!ctx || !master) return;
  buildRecipe(ctx, master, r, ctx.currentTime + 0.005, level);
}

let lastPull = 0;

/** The pull is at `pull` (0 to 1) on a launcher of engine `engine`, class `scale`: a charge step or the full sound as it passes one. */
export function chargeSound(engine: EngineId, scale: ScaleClass, pull: number): void {
  const from = lastPull;
  lastPull = pull;
  const s = ENGINE_SOUND[engine];
  const c = CLASS_SOUND[scale];
  const i = stepToSound(from, pull);
  if (i === null) return;
  play(classed(s.charge, c.pitch * (1 + STEP_RISE * i)), c.level);
  if (CHARGE_STEPS[i] === 1) play(classed(s.full, c.pitch), c.level);
}

/** The shot leaves a launcher of engine `engine`, class `scale`, with pull `power`: false for a sling (its twang plays). */
export function engineReleaseSound(engine: EngineId, scale: ScaleClass, power: number): boolean {
  const r = ENGINE_SOUND[engine].release;
  if (r.length === 0) return false;
  const c = CLASS_SOUND[scale];
  play(classed(r, c.pitch), c.level * (0.7 + 0.3 * Math.max(0, Math.min(1, power))));
  return true;
}

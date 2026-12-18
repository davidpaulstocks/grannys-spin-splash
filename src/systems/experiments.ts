/**
 * Experiments inside one build. A new player is dealt an arm of each live experiment once, from a
 * random seed kept in the save, and keeps it. Every funnel moment worth comparing (the minute marks
 * and the first/* events) is reported a second time tagged with the arm, so Game Events can show one
 * funnel per arm. Assignment and parsing are pure and unit-tested; the save and Poki are touched
 * only by the thin functions at the bottom.
 */

import * as poki from '../poki';
import {
  ARM_PARAM,
  COLOUR_EXPERIMENT,
  LIVE_EXPERIMENTS,
  type ExperimentDef,
} from './experiments.data';
import { saveManager } from './SaveManager';
import { pageSearch } from './testSave';

/** Largest seed handed out (a positive 31-bit integer; 0 means "no seed yet"). */
const SEED_RANGE = 0x7fffffff;
/** FNV-1a constants for the string hash. */
const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
/** Seconds-free separator between a seed and an experiment name in the hash input. */
const KEY_SEPARATOR = ':';

/** A small deterministic string hash (FNV-1a), unsigned. */
export function hashString(text: string): number {
  let h = FNV_OFFSET;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME);
  }
  return h >>> 0;
}

/** The arm a seed deals for an experiment: the same seed and name always give the same arm. */
export function assignArm(seed: number, def: ExperimentDef): string {
  return def.arms[hashString(`${seed}${KEY_SEPARATOR}${def.name}`) % def.arms.length];
}

/** Parses `?arm=colour:B` (several allowed, comma-separated) into name to arm, ignoring unknown names or arms. */
export function forcedArms(
  search: string,
  defs: readonly ExperimentDef[] = LIVE_EXPERIMENTS,
): Record<string, string> {
  const out: Record<string, string> = {};
  const raw = new URLSearchParams(search).get(ARM_PARAM);
  if (!raw) return out;
  for (const pair of raw.split(',')) {
    const [name, arm] = pair.split(KEY_SEPARATOR);
    const def = defs.find((d) => d.name === name);
    if (def && def.arms.includes(arm)) out[name] = arm;
  }
  return out;
}

/** What the arm of one experiment is: forced if the link says so, else stored if still valid, else dealt. */
export function resolveArm(
  def: ExperimentDef,
  seed: number,
  stored: Readonly<Record<string, string>>,
  forced: Readonly<Record<string, string>>,
): string {
  const asked = forced[def.name];
  if (asked) return asked;
  const kept = stored[def.name];
  return kept && def.arms.includes(kept) ? kept : assignArm(seed, def);
}

/** Dealt once per session: which experiments have already been reported. */
const _reported = new Set<string>();

/** The arm of `def` for this player, dealing and saving it on first use (a forced arm is never saved). */
export function armOf(def: ExperimentDef): string {
  const forced = forcedArms(pageSearch());
  if (forced[def.name]) return forced[def.name];
  const data = saveManager.load();
  const seed = data.experimentSeed || 1 + Math.floor(Math.random() * SEED_RANGE);
  const arm = resolveArm(def, seed, data.experimentArms, {});
  if (data.experimentSeed !== seed || data.experimentArms[def.name] !== arm) {
    saveManager.save({
      ...data,
      experimentSeed: seed,
      experimentArms: { ...data.experimentArms, [def.name]: arm },
    });
  }
  return arm;
}

/** True when this player is in the colour experiment's arm B: reached places open fully in colour. */
export function colourFirst(): boolean {
  return armOf(COLOUR_EXPERIMENT) === 'B';
}

/** Reports the arm once a session: `exp/<name>/<arm>`. */
export function reportExperiments(): void {
  for (const def of LIVE_EXPERIMENTS) {
    if (_reported.has(def.name)) continue;
    _reported.add(def.name);
    poki.measure('exp', def.name, armOf(def));
  }
}

/**
 * Repeats a funnel moment tagged with every live arm: `exp/<name>-<arm>/<category>-<what>`, for
 * example `exp/colour-B/minute-3`. Game Events then funnels per arm from `exp/colour/B`.
 */
export function measureTagged(category: string, what: string): void {
  for (const def of LIVE_EXPERIMENTS) {
    poki.measure('exp', `${def.name}-${armOf(def)}`, `${category}-${what}`);
  }
}

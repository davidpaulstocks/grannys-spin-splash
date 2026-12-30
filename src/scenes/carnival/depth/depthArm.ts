/** The DEPTH arm of this session (dealt once, 50/50, never saved), which of its parts this device draws, and its survival marks. */

import * as poki from '../../../poki';
import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { world3dOn } from '../../../r3d/world3d/world3dArm';
import { lightFx } from '../../../systems/lightFx';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import {
  DEPTH_FACTOR,
  DEPTH_ON,
  DEPTH_REPORTED,
  FULL_PARAM,
  FULL_PARTS,
  LIGHT_PARTS,
  type DepthParts,
} from './depth.data';
import { dealDepth, resolveDepthArm, type DepthArm } from './depthRules';

const DEF: ExperimentDef = { name: DEPTH_FACTOR, arms: ['off', 'on'] };
const search = (): string => (TEST_LINKS_ENABLED ? pageSearch() : '');

let arm: DepthArm | null = null;
const sent = new Set<string>();

export function depthArm(): DepthArm {
  arm ??= resolveDepthArm(
    DEPTH_ON,
    world3dOn() ? 'on' : forcedArms(search(), [DEF])[DEF.name],
    () => dealDepth(Math.random),
  );
  return arm;
}

/** The parts drawn now: a phone or a slowed device has the cheap ones. */
export function depthParts(): DepthParts {
  if (!lightFx() || world3dOn()) return FULL_PARTS;
  return new URLSearchParams(search()).get(FULL_PARAM) === '1' ? FULL_PARTS : LIGHT_PARTS;
}

/** `depth-on|off/alive-30|60|120|180/start`, each once a session. */
export function depthAlive(of: DepthArm, seconds: number): void {
  // Not reported since the dealt 3D game (docs/SHIP3D_2026-12-30.md): its arm forces this one on, so the
  // names would mix both; the name budget goes to `world3d-<arm>/alive-...`. Set DEPTH_REPORTED to read it again.
  if (!DEPTH_REPORTED) return;
  const key = `${of}/${seconds}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure(`${DEPTH_FACTOR}-${of}`, `alive-${seconds}`, 'start');
}

/** Forgets the session (tests). */
export function resetDepthArm(): void {
  arm = null;
  sent.clear();
}

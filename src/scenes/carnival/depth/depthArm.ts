/** The DEPTH arm of this session (dealt once, 50/50, never saved), which of its parts this device draws, and its survival marks. */

import * as poki from '../../../poki';
import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { lightFx } from '../../../systems/lightFx';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import {
  DEPTH_FACTOR,
  DEPTH_ON,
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
  arm ??= resolveDepthArm(DEPTH_ON, forcedArms(search(), [DEF])[DEF.name], () =>
    dealDepth(Math.random),
  );
  return arm;
}

/** The parts drawn now: a phone or a slowed device has the cheap ones. */
export function depthParts(): DepthParts {
  if (!lightFx()) return FULL_PARTS;
  return new URLSearchParams(search()).get(FULL_PARAM) === '1' ? FULL_PARTS : LIGHT_PARTS;
}

/** `depth-on|off/alive-30|60|120|180/start`, each once a session. */
export function depthAlive(of: DepthArm, seconds: number): void {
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

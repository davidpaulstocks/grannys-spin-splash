/**
 * Whether this session plays the 3D game (the dealt arm `world3d`). Light on purpose: no three.js, no Phaser,
 * so the flags every scene reads can import it. The arm is dealt once, kept in the save, and cached for the page.
 * `?arm=world3d:on|off` forces it where test links work.
 */

import { armOf, forcedArms } from '../../systems/experiments';
import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { WORLD3D_EXPERIMENT } from '../../systems/experiments.data';
import { WORLD3D_FOR_EVERYONE, WORLD3D_ON } from './world3d.data';
import { capable, resolveWorld3d, type CapabilityFacts, type World3dArm } from './world3dRules';

let arm: World3dArm | null = null;

/** Asks the browser: WebGL 2 by making (and at once dropping) a context, memory and cores where it says. */
export function deviceFacts(): CapabilityFacts {
  const n = navigator as Navigator & { deviceMemory?: number };
  const webgl2 = ((): boolean => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return !!gl;
    } catch {
      return false;
    }
  })();
  return { webgl2, memoryGb: n.deviceMemory ?? 0, cores: n.hardwareConcurrency ?? 0 };
}

/** The session's arm, dealt on first use. Everything outside a browser (unit tests) plays 2D unless a test sets it. */
export function world3dArm(): World3dArm {
  if (arm) return arm;
  const forced = TEST_LINKS_ENABLED
    ? forcedArms(pageSearch(), [WORLD3D_EXPERIMENT])[WORLD3D_EXPERIMENT.name]
    : undefined;
  const hasPage = typeof document !== 'undefined' && !/jsdom/i.test(navigator.userAgent);
  arm = hasPage
    ? resolveWorld3d(
        WORLD3D_ON,
        forced,
        () => capable(deviceFacts()),
        () => (WORLD3D_FOR_EVERYONE ? 'on' : armOf(WORLD3D_EXPERIMENT)),
      )
    : 'off';
  return arm;
}

/** Whether the whole 3D game is on for this player. */
export const world3dOn = (): boolean => world3dArm() === 'on';

/** Sets the session's arm (tests only). */
export function setWorld3dArm(a: World3dArm | null): void {
  arm = a;
}

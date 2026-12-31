/** The dev read-out of the last throw (`window.__lastThrow`, degrees right of straight up): what the aim checks read. */

import { setDebugHook } from '../../../utils/debugHook';

const deg = (a: number): number => ((a + Math.PI / 2) * 180) / Math.PI;

export function recordThrow(angle: number, planAngle: number | null, power: number): void {
  setDebugHook('__lastThrow', {
    deg: deg(angle),
    planDeg: planAngle === null ? null : deg(planAngle),
    power,
  });
}

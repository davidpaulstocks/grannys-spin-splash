/**
 * The Breakthrough factors as on/off flags (docs/BREAKTHROUGH_STRATEGY.md E1). Every lane's feature
 * reads its factor here (`btOn('fuse')`); `?arm=<factor>:on|off` forces it in test-link builds, else
 * the player's dealt arm is used. Also the `window.__arms` read-out for test builds.
 */

import { BT_EXPERIMENTS, type ExperimentDef } from './experiments.data';
import { armOf } from './experiments';
import { TEST_LINKS_ENABLED } from './testSave';

export type BtFactor = 'open' | 'fuse' | 'tempo' | 'gong';

function defOf(factor: BtFactor): ExperimentDef {
  return BT_EXPERIMENTS.find((d) => d.name === factor) as ExperimentDef;
}

/** Whether a factor is on for this player. */
export function btOn(factor: BtFactor): boolean {
  return armOf(defOf(factor)) === 'on';
}

/** Every factor's arm, for logs and the read-out. */
export function btArms(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const def of BT_EXPERIMENTS) out[def.name] = armOf(def);
  return out;
}

/** Installs `window.__arms` (test-link builds only): the arms, as a getter so forcing is visible live. */
export function installArmsReadout(): void {
  if (!TEST_LINKS_ENABLED || typeof window === 'undefined') return;
  Object.defineProperty(window, '__arms', { get: btArms, configurable: true });
}

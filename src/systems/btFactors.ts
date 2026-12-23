/**
 * The Breakthrough factors as on/off flags (docs/BREAKTHROUGH_STRATEGY.md E1). Every lane's feature
 * reads its factor here (`btOn('fuse')`); `?arm=<factor>:on|off` forces it in test-link builds, else
 * the player's dealt arm is used. Also the `window.__arms` read-out for test builds.
 */

import { BT_EXPERIMENTS, BT_TEST, type ExperimentDef } from './experiments.data';
import { armOf, forcedArms } from './experiments';
import { TEST_LINKS_ENABLED, carnivalLink, pageSearch } from './testSave';

export type BtFactor = 'open' | 'fuse' | 'tempo' | 'jeop';

function defOf(factor: BtFactor): ExperimentDef {
  return BT_EXPERIMENTS.find((d) => d.name === factor) as ExperimentDef;
}

/** `?bt=deal` switches the carnival link from "all on" to the real random dealing (for fit tests). */
export const BT_DEAL_PARAM = 'bt';
export const BT_DEAL = 'deal';

/**
 * The arm of a factor (docs/BREAKTHROUGH_STRATEGY.md "How the arms are wired"), pure over its inputs:
 * a forced `?arm=<factor>:on|off` wins; `?bt=deal` deals for real; a `?verb=carnival` link with
 * neither has every factor ON except `fuse` (static things to hit confused the owner, so they are
 * off unless forced); anything else is dealt when `BT_TEST` is true and OFF when it is not.
 */
export function resolveBtArm(
  factor: BtFactor,
  search: string,
  links: boolean,
  btTest: boolean,
  deal: () => string,
): string {
  const forced = forcedArms(search, BT_EXPERIMENTS)[factor];
  if (forced) return forced;
  if (new URLSearchParams(search).get(BT_DEAL_PARAM) === BT_DEAL) return deal();
  if (carnivalLink(search, links)) return factor === 'fuse' ? 'off' : 'on';
  return btTest ? deal() : 'off';
}

/** The arm a factor's definition has for this page. */
export function btArmOf(def: ExperimentDef): string {
  return resolveBtArm(def.name as BtFactor, pageSearch(), TEST_LINKS_ENABLED, BT_TEST, () =>
    armOf(def),
  );
}

/** Whether a factor is on for this player. */
export function btOn(factor: BtFactor): boolean {
  return btArmOf(defOf(factor)) === 'on';
}

/** The Gong is no longer a dealt factor: it appears only when a test link forces `?arm=gong:on`. */
export function gongOn(): boolean {
  return TEST_LINKS_ENABLED && forcedArms(pageSearch()).gong === 'on';
}

/** Every factor's arm, for logs and the read-out. */
export function btArms(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const def of BT_EXPERIMENTS) out[def.name] = btArmOf(def);
  return out;
}

/** Installs `window.__arms` (test-link builds only): the arms, as a getter so forcing is visible live. */
export function installArmsReadout(): void {
  if (!TEST_LINKS_ENABLED || typeof window === 'undefined') return;
  Object.defineProperty(window, '__arms', { get: btArms, configurable: true });
}

/**
 * The end-of-place moment and the villain's gloat (docs/CARNIVAL_WIN_MOMENT.md). Settled, never
 * dealt, so it costs no event name: on for every `?verb=carnival` link, and `?arm=win:off` plays the
 * old FREE! screen and "So close!" card.
 */
export const WIN_ARM: ExperimentDef = { name: 'win', arms: ['off', 'on'] };

/** The `win` arm for an address (pure): a forced arm wins, else on wherever the Carnival is played. */
export function resolveWinArm(search: string, links: boolean): string {
  return (
    forcedArms(search, [WIN_ARM])[WIN_ARM.name] ?? (carnivalLink(search, links) ? 'on' : 'off')
  );
}

export function winOn(): boolean {
  return resolveWinArm(pageSearch(), TEST_LINKS_ENABLED) === 'on';
}

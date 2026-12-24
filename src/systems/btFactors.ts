/**
 * The Carnival's factors as on/off flags (docs/BREAKTHROUGH_STRATEGY.md E1, docs/CARNIVAL_VERB_DESIGN.md
 * section 7). Every feature reads its factor here (`btOn('chain')`); `?arm=<factor>:on|off` forces it
 * in test-link builds, else the Carnival's own arm or the player's dealt arm is used. Also the
 * `window.__arms` read-out for test builds.
 */

import {
  BT_EXPERIMENTS,
  BT_FACTOR_DEFS,
  BT_TEST,
  CARNIVAL_ARMS,
  PLAIN_BUILD_ARM,
  V2_EXPERIMENT,
  V2_FACTORS,
  type ExperimentDef,
} from './experiments.data';
import { armOf, forcedArms } from './experiments';
import { TEST_LINKS_ENABLED, carnivalOn, pageSearch } from './testSave';

/** The dealt factors (chain, prize, simple, jeop) and the settled ones (open, tempo, fuse). */
export type BtFactor = 'chain' | 'prize' | 'simple' | 'jeop' | 'open' | 'tempo' | 'fuse';

function defOf(factor: BtFactor): ExperimentDef {
  return BT_FACTOR_DEFS.find((d) => d.name === factor) as ExperimentDef;
}

/** `?bt=deal` switches the carnival link from its own arms to the real random dealing (for fit tests). */
export const BT_DEAL_PARAM = 'bt';
export const BT_DEAL = 'deal';

const FORCING: readonly ExperimentDef[] = [...BT_FACTOR_DEFS, V2_EXPERIMENT];

/**
 * The arm of a factor, pure over its inputs. In order: a forced `?arm=<factor>:on|off` wins, then
 * `?arm=v2:on|off` for the three verb factors; `?bt=deal` deals the four dealt factors for real; a
 * launch into the Carnival (every plain build, and a test-link build that names no older flow) plays `CARNIVAL_ARMS` (core loop v2 with hearts; fuse off, because static
 * things to hit confused the owner). Anywhere else nothing is on (`PLAIN_BUILD_ARM`) unless a fit
 * test is running (`BT_TEST`), which deals the dealt factors and gives the settled ones their
 * Carnival arm.
 */
export function resolveBtArm(
  factor: BtFactor,
  address: string,
  links: boolean,
  btTest: boolean,
  deal: () => string,
): string {
  // Where test links are off the address is not read at all.
  const search = links ? address : '';
  const forced = forcedArms(search, FORCING);
  const own = forced[factor];
  if (own) return own;
  const v2 = forced[V2_EXPERIMENT.name];
  if (v2 && V2_FACTORS.includes(factor)) return v2;
  const dealt = BT_EXPERIMENTS.some((d) => d.name === factor);
  const params = new URLSearchParams(search);
  if (dealt && params.get(BT_DEAL_PARAM) === BT_DEAL) return deal();
  const named = links && params.get('verb') === 'carnival';
  // A fit test deals the four dealt factors to everyone, except behind an explicit `?verb=carnival`.
  if (dealt && btTest && !named) return deal();
  if (carnivalOn(search, links)) return CARNIVAL_ARMS[factor] ?? PLAIN_BUILD_ARM;
  if (!btTest) return PLAIN_BUILD_ARM;
  return CARNIVAL_ARMS[factor] ?? PLAIN_BUILD_ARM;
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

/** Every factor's arm, dealt and settled, for logs and the read-out. */
export function btArms(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const def of BT_FACTOR_DEFS) out[def.name] = btArmOf(def);
  out[AUTOFIRE_ARM.name] = resolveAutofireArm(pageSearch(), TEST_LINKS_ENABLED);
  out[RAIL_ARM.name] = resolveRailArm(pageSearch(), TEST_LINKS_ENABLED);
  out[UNLOCK_ARM.name] = resolveUnlockArm(pageSearch(), TEST_LINKS_ENABLED);
  out[JUICE_ARM.name] = resolveJuiceArm(pageSearch(), TEST_LINKS_ENABLED);
  out[PAY_ARM.name] = resolvePayArm(pageSearch(), TEST_LINKS_ENABLED);
  out[ENG_ARM.name] = resolveEngArm(pageSearch(), TEST_LINKS_ENABLED);
  return out;
}

/** Installs `window.__arms` (test-link builds only): the arms, as a getter so forcing is visible live. */
export function installArmsReadout(): void {
  if (!TEST_LINKS_ENABLED || typeof window === 'undefined') return;
  Object.defineProperty(window, '__arms', { get: btArms, configurable: true });
}

/**
 * The end-of-place moment and the villain's gloat (docs/CARNIVAL_WIN_MOMENT.md). Settled, never
 * dealt, so it costs no event name: on wherever the Carnival is played (every plain build), and `?arm=win:off` plays the
 * old FREE! screen and "So close!" card.
 */
export const WIN_ARM: ExperimentDef = { name: 'win', arms: ['off', 'on'] };

/** The `win` arm for an address (pure): a forced arm wins, else on wherever the Carnival is played. */
export function resolveWinArm(address: string, links: boolean): string {
  const search = links ? address : '';
  return forcedArms(search, [WIN_ARM])[WIN_ARM.name] ?? (carnivalOn(search, links) ? 'on' : 'off');
}

export function winOn(): boolean {
  return resolveWinArm(pageSearch(), TEST_LINKS_ENABLED) === 'on';
}

/**
 * The unlock moment (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md): the launcher warms, the player's next
 * shot opens the prize, the catch, the power shot. Settled, never dealt, so it costs no event name: on
 * wherever the Carnival is played, and `?arm=unlock:off` plays today's reveal and purchase rule.
 */
export const UNLOCK_ARM: ExperimentDef = { name: 'unlock', arms: ['off', 'on'] };

/** The `unlock` arm for an address (pure): a forced arm wins, else on wherever the Carnival is played. */
export function resolveUnlockArm(address: string, links: boolean): string {
  const search = links ? address : '';
  const forced = forcedArms(search, [UNLOCK_ARM])[UNLOCK_ARM.name];
  return forced ?? (carnivalOn(search, links) ? 'on' : 'off');
}

export function unlockOn(): boolean {
  return resolveUnlockArm(pageSearch(), TEST_LINKS_ENABLED) === 'on';
}

/**
 * Auto-fire for a mouse (docs/CARNIVAL_CONTROLS.md, "No pressing on desktop"): the launcher throws by
 * itself while the brackets sit on something. Settled, never dealt, so it costs no event name: OFF by
 * default (click to throw, drag back for a power shot), and `?arm=autofire:on` in a test build plays auto-fire. Touch never has it.
 */
export const AUTOFIRE_ARM: ExperimentDef = { name: 'autofire', arms: ['off', 'on'] };

/** The `autofire` arm for an address (pure): a forced arm in a test build, else off (the owner chose click and drag-back after trying both, 2026-12-23). */
export function resolveAutofireArm(address: string, links: boolean): string {
  const search = links ? address : '';
  return forcedArms(search, [AUTOFIRE_ARM])[AUTOFIRE_ARM.name] ?? 'off';
}

export function autofireOn(): boolean {
  return resolveAutofireArm(pageSearch(), TEST_LINKS_ENABLED) === 'on';
}

/**
 * The journey rail in play (`progress/ProgressRail`): taken out of the HUD (the owner, 2026-12-23:
 * "too much going on there"), the journey shows on the end-of-place map card. Settled, never dealt:
 * OFF, and `?arm=rail:on` in a test build brings the rail back.
 */
export const RAIL_ARM: ExperimentDef = { name: 'rail', arms: ['off', 'on'] };

/** The `rail` arm for an address (pure): a forced arm in a test build, else off. */
export function resolveRailArm(address: string, links: boolean): string {
  const search = links ? address : '';
  return forcedArms(search, [RAIL_ARM])[RAIL_ARM.name] ?? 'off';
}

export function railOn(): boolean {
  return resolveRailArm(pageSearch(), TEST_LINKS_ENABLED) === 'on';
}

/**
 * Payloads you can see (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md sections 3.4 to 3.6): flight by
 * time with visible arcs, the volley, cluster, roller and mega payloads, and slow engines that hit
 * wide. Settled, never dealt, so it costs no event name: ON in every build since the owner played it
 * (2026-12-24: "These are good. Switch them on altogether"); `?arm=pay:off` in a test build switches it off.
 */
export const PAY_ARM: ExperimentDef = { name: 'pay', arms: ['off', 'on'] };

/** The `pay` arm in a build with no test links (the plain Poki build): on. */
export const PAY_IN_PLAIN_BUILD = true;

/** The `pay` arm for an address (pure): a forced arm in a test build, else `byDefault` (on). */
export function resolvePayArm(address: string, links: boolean, byDefault = PAY_IN_PLAIN_BUILD): string {
  const fallback = byDefault ? 'on' : 'off';
  if (!links) return fallback;
  return forcedArms(address, [PAY_ARM])[PAY_ARM.name] ?? fallback;
}

/**
 * Engines you can feel and hear (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.3, E2 and E3):
 * each of the ten engines pulls, lets go, knocks and sounds like its own machine. Settled, never dealt,
 * so it costs no event name: ON in every build since the owner played it (2026-12-24); `?arm=eng:off`
 * in a test build switches it off. Its camera knock stays softened and is never played in the light mode.
 */
export const ENG_ARM: ExperimentDef = { name: 'eng', arms: ['off', 'on'] };

/** The `eng` arm in a build with no test links (the plain Poki build): on. */
export const ENG_IN_PLAIN_BUILD = true;

/** The `eng` arm for an address (pure): a forced arm in a test build, else `byDefault` (on). */
export function resolveEngArm(address: string, links: boolean, byDefault = ENG_IN_PLAIN_BUILD): string {
  const fallback = byDefault ? 'on' : 'off';
  if (!links) return fallback;
  return forcedArms(address, [ENG_ARM])[ENG_ARM.name] ?? fallback;
}

/**
 * The chain's juice (docs/CARNIVAL_JUICE_STRATEGY_2026-12-23.md): the chime that climbs each link, the
 * thread between links, the growing counter, the wall splats, the release whoosh, the near-miss glint.
 * Settled, never dealt, so it costs no event name: on in a test-link build wherever the Carnival is
 * played, `?arm=juice:off` switches it off, and a plain build follows `plainOn` (off until the owner has felt it).
 */
export const JUICE_ARM: ExperimentDef = { name: 'juice', arms: ['off', 'on'] };

/** The `juice` arm for an address (pure). */
export function resolveJuiceArm(address: string, links: boolean, plainOn = false): string {
  if (!links) return plainOn && carnivalOn('', false) ? 'on' : 'off';
  return (
    forcedArms(address, [JUICE_ARM])[JUICE_ARM.name] ?? (carnivalOn(address, true) ? 'on' : 'off')
  );
}

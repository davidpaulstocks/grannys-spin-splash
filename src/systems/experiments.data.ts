/**
 * The Breakthrough factorial (docs/BREAKTHROUGH_STRATEGY.md section 10): when true, the four factors
 * (open, fuse, tempo, jeop) are live in `LIVE_EXPERIMENTS` and every player is dealt an arm of each.
 * The lead flips it for the fit test; `?arm=<factor>:on|off` forces a factor in test-link builds
 * either way, and the Carnival prototype always reports its factors.
 */
export const BT_TEST = false;

/**
 * The live experiments. Several can run at once: each arm is dealt from an independent hash of the
 * player's seed and the experiment's name (docs/BREAKTHROUGH_STRATEGY.md E1), so every factor's main
 * effect is read on half the plays against the other half. Each lists its arms; the first arm is
 * today's behaviour. Poki's Game Events then shows a funnel per arm. Names stay short and fixed:
 * Poki never forgets an event name.
 */

/** One experiment: its name and its arms (the first is the control). */
export interface ExperimentDef {
  readonly name: string;
  readonly arms: readonly string[];
}

/**
 * The opening experiment (Colour-In Tour): `gust` opens a place with the opening gust that starts the
 * colour, `faded` opens it faded and waits for the first stroke. Defined but not live: the lead adds it
 * to `LIVE_EXPERIMENTS` for a fit test. The colour experiment it replaces is retired.
 */
export const OPENING_EXPERIMENT: ExperimentDef = { name: 'opening', arms: ['gust', 'faded'] };

/**
 * The phone control, decided by the owner (2026-12-19): arm B, one thumb (the drag itself fires), is the
 * control on every touch device; arm A (grab-the-gun drag plus a FIRE button) is only reachable with
 * `?arm=control:A` in a test build. Not a live experiment: no arm is dealt or saved.
 */
export const CONTROL_EXPERIMENT: ExperimentDef = { name: 'control', arms: ['A', 'B'] };

/** How the one-thumb aim behaves after a lift: stays (none), halfway back (half) or all the way (full). Test-link only, not dealt. */
export const RETURN_EXPERIMENT: ExperimentDef = { name: 'return', arms: ['none', 'half', 'full'] };

/** The Breakthrough factors, each dealt independently at 50%: the first arm, `off`, is today's behaviour. */
export const OPEN_EXPERIMENT: ExperimentDef = { name: 'open', arms: ['off', 'on'] };
export const FUSE_EXPERIMENT: ExperimentDef = { name: 'fuse', arms: ['off', 'on'] };
export const TEMPO_EXPERIMENT: ExperimentDef = { name: 'tempo', arms: ['off', 'on'] };
/** Hearts, knock-outs and heart balloons in the carnival (docs/CARNIVAL_JEOPARDY_DESIGN.md); `on` is the survival game, `off` is today's coin losses. */
export const JEOP_EXPERIMENT: ExperimentDef = { name: 'jeop', arms: ['off', 'on'] };
/** The Gong lost its place in the factorial to `jeop`; it stays forceable with `?arm=gong:on`. */
export const GONG_EXPERIMENT: ExperimentDef = { name: 'gong', arms: ['off', 'on'] };

/** The four factors of the factorial fit test, in a fixed order. */
export const BT_EXPERIMENTS: readonly ExperimentDef[] = [
  OPEN_EXPERIMENT,
  FUSE_EXPERIMENT,
  TEMPO_EXPERIMENT,
  JEOP_EXPERIMENT,
];

/** Every experiment running in this build: the four factors when `BT_TEST` is on, else none. */
export const LIVE_EXPERIMENTS: readonly ExperimentDef[] = BT_TEST ? BT_EXPERIMENTS : [];

/** The test link that forces an arm: `?arm=opening:faded` (test links only). */
export const ARM_PARAM = 'arm';

/** Every experiment a test link may force with `?arm=`, live or not. */
export const FORCEABLE_EXPERIMENTS: readonly ExperimentDef[] = [
  ...BT_EXPERIMENTS,
  GONG_EXPERIMENT,
  OPENING_EXPERIMENT,
  CONTROL_EXPERIMENT,
  RETURN_EXPERIMENT,
];

/**
 * The live experiments, at most one at a time (reports/Poki research and backlog.md section 5.2).
 * Each lists its arms; the first arm is today's behaviour. Poki's Game Events then shows a funnel
 * per arm. Names stay short and fixed: Poki never forgets an event name.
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

/** Every experiment running in this build (none: `OPENING_EXPERIMENT` waits for a fit test). */
export const LIVE_EXPERIMENTS: readonly ExperimentDef[] = [];

/** The test link that forces an arm: `?arm=opening:faded` (test links only). */
export const ARM_PARAM = 'arm';

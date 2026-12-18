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

/** The colour experiment: A is today's opening, B opens each reached place fully in colour. */
export const COLOUR_EXPERIMENT: ExperimentDef = { name: 'colour', arms: ['A', 'B'] };

/** Every experiment running in this build. */
export const LIVE_EXPERIMENTS: readonly ExperimentDef[] = [COLOUR_EXPERIMENT];

/** The test link that forces an arm: `?arm=colour:B` (test links only). */
export const ARM_PARAM = 'arm';

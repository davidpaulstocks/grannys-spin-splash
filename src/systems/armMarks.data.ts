/**
 * The dealt arms' survival marks on the session clock (docs/WP1_SYSTEMS_2026-12-30.md), every name's numbers.
 * One factor's names are `<factor>-<arm>/alive-<s>/start`; only the factors and marks listed here can be sent,
 * so the name budget (`MAX_EVENT_NAMES`, 115 in a plain build) cannot be overrun by a typo.
 */

export interface ArmMarkSpec {
  /** The factor's name in a tag: `gardenlen-quick/...`. */
  readonly factor: string;
  /** Its two arms. */
  readonly arms: readonly [string, string];
  /** Seconds of live play at which a session in an arm is counted alive. */
  readonly marksS: readonly number[];
}

/** `quick` (the Garden's boss by 30 s; WP2): 2 arms x 3 marks = 6 names. */
export const GARDENLEN_MARKS: ArmMarkSpec = {
  factor: 'gardenlen',
  arms: ['quick', 'long'],
  marksS: [30, 60, 180],
};
/** `tapfirst` (a finger taps first; WP3): 2 arms x 4 marks = 8 names. */
export const TAPFIRST_MARKS: ArmMarkSpec = {
  factor: 'tapfirst',
  arms: ['on', 'off'],
  marksS: [15, 30, 60, 180],
};
export const ARM_MARK_SPECS: readonly ArmMarkSpec[] = [GARDENLEN_MARKS, TAPFIRST_MARKS];

/** The first fifteen seconds (opportunity 31): the clock and the line between few and enough own hits. */
export const FIRST_FIFTEEN = {
  /** Live play seconds at which `hit15/<low|ok>` is decided. */
  atS: 15,
  /** This many own bomb hits or more is `ok`; fewer is `low` (0 to 2). */
  okFrom: 3,
} as const;

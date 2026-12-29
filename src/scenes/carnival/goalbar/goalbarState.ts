/** The story's lock progress, set once a frame by `arcFrame` and read by the goal bar (no engine, so tests can set it). */

let progress = 0;
let round = 0;

export function setGoalProgress(p: number, r: number): void {
  progress = p;
  round = r;
}

export const goalProgress = (): { progress: number; round: number } => ({ progress, round });

/** Something standing on the stage that a bolt can hit: the dust sheet, the egg. */

export interface StageProp {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /** A bolt reached it at (x, y). */
  hitAt(x: number, y: number): void;
  update(dtMs: number, nowMs: number): void;
  destroy(): void;
}

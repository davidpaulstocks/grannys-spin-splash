/** What the orchestra tells the game about the notes it plays. */

export interface OrchestraSpinnerSnapshot {
  /** 0..1 — this spinner's charge as a fraction of MAX_SPINNER_SPEED. */
  readonly charge: number;
}

/** A note that has just sounded, for the wall to react to. */
export interface OrchestraNote {
  /** Index into the spinner list passed to `updateMix`. */
  readonly spinner: number;
  readonly velocity: number;
  /** True when the note was the player's own squirt rather than the written part. */
  readonly spray: boolean;
}

/** A note that has been scheduled and is waiting to be reported to the wall. */
export interface PendingNote extends OrchestraNote {
  readonly time: number;
}

/**
 * The charge each seat plays at: the loudest of the spinners seated at it
 * (walls larger than the score share seats), clamped to 0..1.
 */
export function seatCharges(
  spinners: readonly OrchestraSpinnerSnapshot[],
  seatCount: number,
): number[] {
  const charges = new Array<number>(seatCount).fill(0);
  spinners.forEach((spinner, i) => {
    const seat = i % seatCount;
    charges[seat] = Math.max(charges[seat] ?? 0, Math.min(1, Math.max(0, spinner.charge)));
  });
  return charges;
}

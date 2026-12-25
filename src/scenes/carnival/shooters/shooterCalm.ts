/**
 * A tiny registry so the rush's calm and hold (a level-up's wash, a pick) also calm the angry
 * creatures, without the rush and the shooters importing each other.
 */

let calmFn: ((ms: number, clear: boolean) => void) | null = null;
/** A FIRST TEN SECONDS opening ran this session (set by the shooters when they see it). */
let teachDone = false;

export function setShooterCalm(fn: ((ms: number, clear: boolean) => void) | null): void {
  calmFn = fn;
}

/** Holds the angry creatures for `ms`; with `clear` their bombs in the air and their aims go too (no pay, no heart). */
export function calmShooters(ms: number, clear: boolean): void {
  calmFn?.(ms, clear);
}

/** Whether the session's first angry bomb (the taught one, a near miss) has been thrown. */
export function shooterTaught(): boolean {
  return teachDone;
}

export function markShooterTaught(): void {
  teachDone = true;
}

/** Forgets the session (tests). */
export function resetShooterTeach(): void {
  teachDone = false;
}

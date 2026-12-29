/** The two one-line hooks the game calls (a bomb's burst, a bandleader freed) and the one listener that answers them. Nothing here depends on the stage. */

export interface SplashEvent {
  readonly x: number;
  readonly y: number;
  readonly chain: number;
  readonly size: number;
}

export interface LifeListener {
  splash(e: SplashEvent): void;
  freed(x: number, y: number): void;
}

let listener: LifeListener | null = null;

/** The stage's life takes the hooks up (null puts them down). */
export function setLifeListener(l: LifeListener | null): void {
  listener = l;
}

/** A bomb burst at logic point (x, y) while the chain stands at `chain`. */
export function lifeSplash(x: number, y: number, chain: number, size = 1): void {
  listener?.splash({ x, y, chain, size });
}

/** A caged bandleader burst free at logic point (x, y). */
export function lifeFreed(x: number, y: number): void {
  listener?.freed(x, y);
}

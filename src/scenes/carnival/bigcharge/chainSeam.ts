/** Where the strike's chain says it is still going, so no new throw starts over it (read by `airMs`). */

let until = 0;

/** The chain is busy for `ms` from now. */
export function chainBusyFor(ms: number): void {
  until = Math.max(until, performance.now() + ms);
}

/** How long the chain still has to run, ms (0: not busy). */
export const chainLeftMs = (): number => Math.max(0, until - performance.now());

export function chainReset(): void {
  until = 0;
}

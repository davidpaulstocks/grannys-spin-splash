/** Whether this page draws everything into one canvas: said once, when the game is made (`oneCanvas.ts`), read by the tiers. Its own file so the tiers need nothing else of it. */

let lean = false;

export const leanNow = (): boolean => lean;

export function setLean(on: boolean): void {
  lean = on;
}

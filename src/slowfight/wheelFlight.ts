/** Whether the wheel now up ends with the aeroplane's flight (settled by `decideFlight` as it is made). Kept apart from the engine so the wheel's pure rules can ask. */

let flies = true;

export const wheelFlies = (): boolean => flies;

export function setWheelFlies(on: boolean): void {
  flies = on;
}

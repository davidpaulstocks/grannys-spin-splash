/** True while the uplifted wheel or its fly-over fills the screen: the 3D launcher (drawn over the whole game on its own) is held back so it does not stand in front of the wheel. */

let covering = false;

/** Whether the wheel covers the game now. */
export const wheelCovers = (): boolean => covering;

/** Sets it (the wheel's card, as it shows and hides). */
export function setWheelCovers(on: boolean): void {
  covering = on;
}

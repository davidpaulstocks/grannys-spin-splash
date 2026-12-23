/**
 * A live switch the aim reads (`controls/PreviewLine.ts`): while a power shot is loaded the splash's
 * dashed zone is shown even when the aim is locked onto a creature, so the player sees the bigger
 * splash before letting go. Off (as always before) otherwise.
 */
export const powerAim = { zoneOnLock: false };

/**
 * Pressure (report D1, 2026-12-14): every press of the fire button, a click or Space adds
 * pressure, it drains slowly, and more pressure means a fatter, harder jet. Full pressure is a
 * MAX surge that rings the blaster gold for two seconds. Pure, so it is unit-tested.
 *
 * Deviation from the report's numbers: the jet's strength is a multiplier on what the water did
 * before (idle 1.0, never weaker), so a player who does nothing is exactly as well off as before
 * and more feel never means more failing.
 */

/** Pressure one press adds (0 to 1). */
export const PRESS_ADD = 0.14;
/** Pressure lost a second while nothing is held. */
export const DRAIN_PER_S = 0.25;
/** Held, the pressure never falls under this and drains at this share of the usual rate. */
export const HOLD_FLOOR = 0.2;
export const HOLD_DRAIN_SHARE = 0.4;
/** How long the MAX surge lasts, ms, and the pressure it falls back to. */
export const SURGE_MS = 2000;
export const SURGE_EXIT_LEVEL = 0.45;
/** The jet's strength: idle, at full pressure, and in a surge. */
export const JET_IDLE = 1;
export const JET_FULL = 1.7;
export const JET_SURGE = 2.2;

export interface PressureState {
  level: number;
  surgeMs: number;
}

export function newPressure(): PressureState {
  return { level: 0, surgeMs: 0 };
}

/** A press: adds pressure; returns true the moment a MAX surge begins. */
export function press(s: PressureState): boolean {
  if (s.surgeMs > 0) {
    s.surgeMs = SURGE_MS;
    return false;
  }
  s.level = Math.min(1, s.level + PRESS_ADD);
  if (s.level < 1) return false;
  s.surgeMs = SURGE_MS;
  return true;
}

/** Moves the pressure on by `deltaMs`; `held` is true while a button, click or Space is down. */
export function stepPressure(s: PressureState, deltaMs: number, held: boolean): void {
  if (s.surgeMs > 0) {
    s.surgeMs -= deltaMs;
    s.level = 1;
    if (s.surgeMs <= 0) {
      s.surgeMs = 0;
      s.level = SURGE_EXIT_LEVEL;
    }
    return;
  }
  const rate = DRAIN_PER_S * (held ? HOLD_DRAIN_SHARE : 1);
  const floor = held ? HOLD_FLOOR : 0;
  s.level = Math.max(floor, s.level - (rate * deltaMs) / 1000);
}

/** The jet's strength: a multiplier on the water's width and on what each hit fills. */
export function jetStrength(s: PressureState): number {
  if (s.surgeMs > 0) return JET_SURGE;
  return JET_IDLE + (JET_FULL - JET_IDLE) * s.level;
}

/** The first this many places of the journey have no thumb stick and no FIRE button (A1, A2): the finger or mouse just aims. */
export const SIMPLE_PLACES = 2;
/** A finger's water keeps flowing this long after it lifts (no FIRE button to hold), ms. */
export const FINGER_LINGER_MS = 1500;

/** True when the FIRE button, the SPACE keycap and the hand that teaches the button are built (from the third place). */
export function fireButtonShown(placeIndex: number): boolean {
  return placeIndex >= SIMPLE_PLACES;
}

/** True when the touch thumb stick is built (from the third place; before it the finger aims directly). */
export function stickShown(placeIndex: number): boolean {
  return placeIndex >= SIMPLE_PLACES;
}

/** True when a finger's water is held back: no stick, the finger is up and its linger has run out. */
export function fingerGated(
  noStick: boolean,
  touchAim: boolean,
  fingerDown: boolean,
  now: number,
  lingerUntil: number,
): boolean {
  return noStick && touchAim && !fingerDown && now > lingerUntil;
}

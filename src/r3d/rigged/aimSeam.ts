/** Who is winding up a throw right now (the shooters say so each frame; the stage's skeletons read it to turn and lunge). */

const aiming = new WeakMap<object, boolean>();

export function setAiming(who: object, on: boolean): void {
  aiming.set(who, on);
}

export function isAiming(who: object | null): boolean {
  return !!who && aiming.get(who) === true;
}

const modelled = new WeakSet<object>();

/** The stage says each frame whether it draws a body for this creature, so the flat brow and scarf stickers are not laid over a modelled one. */
export function setModelled(who: object, on: boolean): void {
  if (on) modelled.add(who);
  else modelled.delete(who);
}

export function isModelled(who: object): boolean {
  return modelled.has(who);
}

/**
 * Two small facts about an instrument that moves (the Concert's fairground motion), kept apart from
 * `Spinner` so the water can read them without the entity growing: where it will be a moment from
 * now (so a shot can lead it) and whether it is ducked out of reach (a pop-up that is down, a belt
 * seat at the wrap). Both are registered by whatever moves the instrument and forgotten with it.
 */

/** Where an instrument will stand `seconds` from now. */
export type LeadFn = (seconds: number) => { readonly x: number; readonly y: number };

const leads = new WeakMap<object, LeadFn>();
const ducked = new WeakSet<object>();

/** Registers (or, with null, forgets) how to predict `spinner`'s place. */
export function setLead(spinner: object, lead: LeadFn | null): void {
  if (lead) leads.set(spinner, lead);
  else leads.delete(spinner);
}

/** Where `spinner` will be in `seconds`, or null when it stands still (or nothing predicts it). */
export function leadPoint(
  spinner: object,
  seconds: number,
): { readonly x: number; readonly y: number } | null {
  return leads.get(spinner)?.(seconds) ?? null;
}

/** Marks `spinner` as out of reach (no aim, no hit, no blast) or back in play. */
export function setDucked(spinner: object, down: boolean): void {
  if (down) ducked.add(spinner);
  else ducked.delete(spinner);
}

/** True while `spinner` is ducked and cannot be targeted. */
export function isDucked(spinner: object): boolean {
  return ducked.has(spinner);
}

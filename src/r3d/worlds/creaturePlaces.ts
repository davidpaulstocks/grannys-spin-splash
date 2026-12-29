/**
 * Where each creature model is fetched: a model listed here is loaded only on the stage of its place(s); one not listed is loaded everywhere
 * (the Garden's, as before). A place adds its own models as one row each, so another place's stage never pays for them.
 */

import { activeKit } from './stageKit';

export const CREATURE_PLACES: Readonly<Record<string, readonly string[]>> = {
  // The Workshop's gang.
  plug_imp: ['workshop'],
  windup_mouse: ['workshop'],
  chatter_teeth: ['workshop'],
  peg_crab: ['workshop'],
  robot_vacuum: ['workshop'],
  robot: ['workshop'],
  penny_pincher: ['workshop'],
  sponge_knight: ['workshop'],
  tumble_dryer: ['workshop'],
  hairdryer_hornet: ['workshop'],
};

/** Whether the model `id` stands on the stage now up. */
export function modelWantedHere(id: string, place: string = activeKit().id): boolean {
  const at = CREATURE_PLACES[id];
  return !at || at.includes(place);
}

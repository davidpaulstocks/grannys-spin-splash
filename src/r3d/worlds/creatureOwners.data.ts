/** Which places a modelled creature belongs to: ONE ROW A WORLD (a world's models are fetched only where it is played). A creature not listed belongs to every place; one listed under several places is shared by them. */

import { KITCHEN_CREATURES } from '../creatures/cast.kitchen.data';
import { FUNFAIR_CREATURES } from '../creatures/cast.funfair.data';
import { DESERT_CREATURES } from '../creatures/cast.desert.data';
import { SALOON_CREATURES } from '../creatures/cast.saloon.data';
import { JUNGLE_CREATURES } from '../creatures/cast.jungle.data';
import { DINO_CREATURES } from '../creatures/cast.dino.data';
import { BEACH_CREATURES } from '../creatures/cast.beach.data';
import { SPEEDBOAT_CREATURES } from '../creatures/cast.speedboat.data';
import { SEA_CREATURES } from '../creatures/cast.sea.data';
import { CASTLE_CREATURES } from '../creatures/cast.castle.data';
import { HAUNTED_CREATURES } from '../creatures/cast.haunted.data';
import { SPACE_CREATURES } from '../creatures/cast.space.data';
import { SHIP_CREATURES } from '../creatures/cast.ship.data';
import { MOUNTAINS_CREATURES } from '../creatures/cast.mountains.data';
import { ANTARCTICA_CREATURES } from '../creatures/cast.antarctica.data';
import { STADIUM_CREATURES } from '../creatures/cast.stadium.data';
import { CRICKET_CREATURES } from '../creatures/cast.cricket.data';
import { WORKSHOP_CREATURES } from '../creatures/cast.workshop.data';

const TOY_CREATURES: readonly string[] = [
  'windup_mouse',
  'bandit_teddy',
  'spinning_top',
  'block_tower',
  'kite',
];

const OWNED: Readonly<Record<string, readonly string[]>> = {
  // The Funfair's own model, and the pictures it shares with the Kitchen, the Toy Shop and the Workshop.
  funfair: [...Object.keys(FUNFAIR_CREATURES), 'chatter_teeth', 'windup_mouse', 'rubber_chicken', 'plug_imp', 'bandit_teddy', 'penny_pincher'],
  // The Disco's gang are all skeletons; it borrows only the Toy Shop's spinning top (its big one).
  disco: ['spinning_top'],
  stadium: Object.keys(STADIUM_CREATURES),
  cricket: Object.keys(CRICKET_CREATURES),
  saloon: Object.keys(SALOON_CREATURES),
  desert: Object.keys(DESERT_CREATURES),
  jungle: Object.keys(JUNGLE_CREATURES),
  dino: Object.keys(DINO_CREATURES),
  beach: Object.keys(BEACH_CREATURES),
  speedboat: Object.keys(SPEEDBOAT_CREATURES),
  sea: Object.keys(SEA_CREATURES),
  castle: Object.keys(CASTLE_CREATURES),
  haunted: Object.keys(HAUNTED_CREATURES),
  space: Object.keys(SPACE_CREATURES),
  ship: Object.keys(SHIP_CREATURES),
  mountains: Object.keys(MOUNTAINS_CREATURES),
  antarctica: Object.keys(ANTARCTICA_CREATURES),
  kitchen: Object.keys(KITCHEN_CREATURES),
  // The Office's gang wear their own skeletons; these two are the painted stand-ins' models with the skeletons off.
  office: ['penny_pincher', 'plug_imp'],
  // The Toy Shop also wears the Kitchen's chattering teeth, robot vacuum and rubber chicken and the Workshop's robot (one model a picture).
  toyshop: [...TOY_CREATURES, 'chatter_teeth', 'robot_vacuum', 'rubber_chicken', 'robot'],
  // The Workshop's own models, and the pictures it shares with the Kitchen and the Toy Shop.
  workshop: [
    ...Object.keys(WORKSHOP_CREATURES),
    'plug_imp',
    'windup_mouse',
    'chatter_teeth',
    'robot_vacuum',
    'penny_pincher',
    'sponge_knight',
    'tumble_dryer',
  ],
};

export const CREATURE_OWNER: Readonly<Record<string, readonly string[]>> = (() => {
  const out: Record<string, string[]> = {};
  for (const [place, ids] of Object.entries(OWNED))
    for (const id of ids) (out[id] ??= []).push(place);
  return out;
})();

/** Whether the creature `id` is wanted in `place`: one of its own places, or everyone's. */
export const creatureHere = (id: string, place: string): boolean => {
  const owners = Object.hasOwn(CREATURE_OWNER, id) ? CREATURE_OWNER[id] : undefined;
  return owners === undefined || owners.includes(place);
};

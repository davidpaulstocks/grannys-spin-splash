/** Where each place's pack is: ONE LINE A WORLD, always a dynamic import, so a world's gang is fetched only when it is about to be played (docs/LAZY_WORLDS_2026-12-30.md). The Garden has none: it is in the first download. */

import type { WorldPack } from './worldPack.types';

type Fetch = () => Promise<{ readonly PACK: WorldPack }>;

export const PACKS: Readonly<Record<string, Fetch>> = {
  kitchen: () => import('./kitchen.pack'),
  toyshop: () => import('./toyshop.pack'),
  workshop: () => import('./workshop.pack'),
  funfair: () => import('./funfair.pack'),
  office: () => import('./office.pack'),
  bowling: () => import('./bowling.pack'),
  disco: () => import('./disco.pack'),
  stadium: () => import('./stadium.pack'),
  cricket: () => import('./cricket.pack'),
  car: () => import('./car.pack'),
  train: () => import('./train.pack'),
  saloon: () => import('./saloon.pack'),
  desert: () => import('./desert.pack'),
  jungle: () => import('./jungle.pack'),
  dino: () => import('./dino.pack'),
  beach: () => import('./beach.pack'),
  speedboat: () => import('./speedboat.pack'),
  sea: () => import('./sea.pack'),
  castle: () => import('./castle.pack'),
  haunted: () => import('./haunted.pack'),
  space: () => import('./space.pack'),
  ship: () => import('./ship.pack'),
  mountains: () => import('./mountains.pack'),
  antarctica: () => import('./antarctica.pack'),
};

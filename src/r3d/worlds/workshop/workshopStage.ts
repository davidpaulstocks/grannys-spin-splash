/** The Workshop's row in `worlds/placeStages.ts`: the plank wall and floor and the painted props, stood up through the shared prop-set builder. */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { picture } from '../../diorama/stagePicture';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSet, standing, type PropSetData } from '../propSet';
import type { PlaceStage } from '../placeStages';
import { WORKSHOP_BOXES, WORKSHOP_PROPS_SIZE } from './workshopAtlas.data';
import {
  WORKSHOP_AIR,
  WORKSHOP_ART,
  WORKSHOP_FLOOR,
  WORKSHOP_TALL,
  WORKSHOP_WALL,
  WORKSHOP_WIDE,
} from './workshop.data';

const SET: PropSetData = {
  boxes: WORKSHOP_BOXES,
  size: WORKSHOP_PROPS_SIZE,
  flat: new Set<string>(),
  hangers: new Set<string>(),
};

/** The whole still set for a view of this shape; `full` false leaves out the extra props. */
export function workshopGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, WORKSHOP_WALL);
  lawn(b, s, WORKSHOP_FLOOR);
  const props = (s.tall ? WORKSHOP_TALL : WORKSHOP_WIDE)
    .filter((p) => full || !p.extra)
    .map((p) => standing(s, p));
  drawSet(SET, b, s, props, WORKSHOP_FLOOR.shadowFrom * s.d);
  return b.done();
}

/** Fetches the wall, the floor tile and the props atlas (about 1 MB, asked for only where the Workshop plays). */
async function workshopArt(): Promise<StageArt> {
  const [atlas, grass, props] = await Promise.all([
    picture(WORKSHOP_ART.atlas),
    picture(WORKSHOP_ART.floor),
    picture(WORKSHOP_ART.props),
  ]);
  return { flats: new Map(), atlas, grass, props, look: null };
}

export const WORKSHOP_STAGE: PlaceStage = {
  id: 'workshop',
  art: workshopArt,
  geometry: workshopGeometry,
  air: WORKSHOP_AIR,
};

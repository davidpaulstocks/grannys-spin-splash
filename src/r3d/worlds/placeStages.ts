/**
 * The 3D stage of each place that is not the Garden: ONE ROW A WORLD (docs/WORLD_KITCHEN_2026-12-30.md). A row says how to make the
 * place's pictures (no download: they are painted at load), how to stand its set on the stage, what its air is and what lives in it.
 * The Garden keeps its own pipeline (`diorama/stageMesh.ts`) and has no row.
 */

import type { BufferGeometry, Scene } from 'three';

import type { Stage } from '../diorama/dioramaRules';
import type { StageArt } from '../diorama/stageArt';
import type { Sparks } from '../look/life/Sparks';
import type { AirSpec } from './airSpec';
import { BOWLING_STAGE } from './bowling/bowlingStage';
import { DISCO_STAGE } from './disco/discoStage';
import { KITCHEN_STAGE } from './kitchen/kitchenStage';
import { FUNFAIR_STAGE } from './funfair/funfairStage';
import { OFFICE_STAGE } from './office/officeStage';
import { STADIUM_STAGE } from './stadium/stadiumStage';
import { TOY_STAGE } from './toyshop/toyshopStage';
import { WORKSHOP_STAGE } from './workshop/workshopStage';

/** What the stage asks of the ambient life of a place. */
export interface AmbientLike {
  scare(s: Stage, x: number, y: number): void;
  step(s: Stage, dt: number, t: number): void;
  destroy(): void;
}

export interface PlaceStage {
  readonly id: string;
  /** Paints the pictures (a canvas, no download) and makes the textures. */
  art(): Promise<StageArt>;
  /** The whole still set for a view of this shape; `full` false leaves out the extras (a slow device). */
  geometry(s: Stage, full: boolean, art: StageArt): BufferGeometry;
  /** Stands the place's numbers up on the data the Garden's pipeline reads (a place built on that pipeline: the Funfair). Called before anything is asked of the stage. */
  enter?(): void;
  readonly air: AirSpec;
  /** Small friends in the scenery (never targets). */
  life?(scene: Scene, sparks: Sparks, low: boolean): AmbientLike;
}

/** One row a world. */
export const PLACE_STAGES: Readonly<Record<string, PlaceStage>> = {
  kitchen: KITCHEN_STAGE,
  toyshop: TOY_STAGE,
  workshop: WORKSHOP_STAGE,
  funfair: FUNFAIR_STAGE,
  office: OFFICE_STAGE,
  bowling: BOWLING_STAGE,
  disco: DISCO_STAGE,
  stadium: STADIUM_STAGE,
};

/** Stands `place` up on the shared data (the Garden's own for a place with no overlay): call before the stage is made. */
/** The overlay's setter, once something has fetched it (a place built on the Garden's pipeline). */
let stand: ((id: string) => string) | null = null;
export const setStander = (f: (id: string) => string): void => {
  stand = f;
};
export const enterPlace = (place: string): void => {
  const own = placeStage(place);
  if (own?.enter) own.enter();
  else if (stand) stand('garden');
};

export const placeStage = (place: string): PlaceStage | undefined =>
  Object.hasOwn(PLACE_STAGES, place) ? PLACE_STAGES[place] : undefined;

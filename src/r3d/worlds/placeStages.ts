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
import { KITCHEN_STAGE } from './kitchen/kitchenStage';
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
  geometry(s: Stage, full: boolean): BufferGeometry;
  readonly air: AirSpec;
  /** Small friends in the scenery (never targets). */
  life?(scene: Scene, sparks: Sparks, low: boolean): AmbientLike;
}

/** One row a world. */
export const PLACE_STAGES: Readonly<Record<string, PlaceStage>> = {
  kitchen: KITCHEN_STAGE,
  toyshop: TOY_STAGE,
  workshop: WORKSHOP_STAGE,
};

export const placeStage = (place: string): PlaceStage | undefined =>
  Object.hasOwn(PLACE_STAGES, place) ? PLACE_STAGES[place] : undefined;

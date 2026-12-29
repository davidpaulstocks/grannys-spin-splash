/**
 * One stage kit per place that has a 3D stage: which pictures it stands on, which props stand where, and which of the Garden's extras
 * (flats, grass look, air, cover) it leaves out. The Garden's kit is the diorama's own constants; a new place adds one file here
 * (`<place>.stage.ts`) and one row in `KITS`. Nothing about a place is read anywhere else.
 */

import type { Place } from '../diorama/diorama.data';
import { GARDEN_KIT } from './garden.stage';
import { WORKSHOP_KIT } from './workshop.stage';

export type Box = readonly [number, number, number, number];

export interface PropPlace {
  readonly prop: string;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  readonly lit?: number;
  readonly sway?: number;
  /** Left out on a slow device. */
  readonly extra?: boolean;
  /** Raised off the floor, a share of its own height (a thing hung on the wall). */
  readonly lift?: number;
}

export interface StageKit {
  readonly id: string;
  readonly art: {
    /** The flats' model (null: the place stands none). */
    readonly model: string | null;
    readonly atlas: string;
    readonly grass: string;
    readonly props: string;
  };
  readonly atlasPx: number;
  /** The open sky (or the back wall) in the atlas, px. */
  readonly skyBox: {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
  };
  readonly propBoxes: Readonly<Record<string, Box>>;
  readonly propsSize: { readonly w: number; readonly h: number };
  readonly propsTall: readonly PropPlace[];
  readonly propsWide: readonly PropPlace[];
  /** Props lying flat on the ground rather than standing. */
  readonly flatProps: readonly string[];
  /** The floor: where its far edge lies (a share of the eye's distance; null: just behind the fence) and one tile's size. */
  readonly floorFar: { readonly tall: number; readonly wide: number } | null;
  readonly tile: number;
  /** Depth (share of the eye's distance) from which things in front cast a shadow on the floor; null: the fence's. */
  readonly shadowFrom: number | null;
  /** The canvas's clear colour. */
  readonly clear: number;
  /** The Garden's extras. */
  readonly flats: boolean;
  readonly ground: boolean;
  readonly air: boolean;
  readonly blades: boolean;
  readonly leaves: boolean;
  readonly cover: boolean;
  readonly life: boolean;
  /** The painted pictures of the stage at rest (null: the place's own painted backdrop shows until the stage does). */
  readonly stills: { readonly wide: StillArt; readonly tall: StillArt } | null;
}

export interface StillArt {
  readonly key: string;
  readonly path: string;
}

export type { Place };

export const KITS: Readonly<Record<string, StageKit>> = {
  garden: GARDEN_KIT,
  workshop: WORKSHOP_KIT,
};

let active: StageKit = GARDEN_KIT;

/** The kit of this place (undefined: no 3D stage there). */
export const kitFor = (placeId: string): StageKit | undefined => KITS[placeId];

/** The kit the stage now stands on. */
export const activeKit = (): StageKit => active;

/** Makes this place's kit the one every stage part reads. */
export function selectKit(placeId: string): void {
  active = KITS[placeId] ?? GARDEN_KIT;
}

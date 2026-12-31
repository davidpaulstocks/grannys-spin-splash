/**
 * The 3D stage of each place that is not the Garden: ONE ROW A WORLD (docs/WORLDS_TEMPLATE_2026-12-30.md). A row, in the place's own `<place>Stage.ts`, says how to make the
 * place's pictures (no download: they are painted at load), how to stand its set on the stage, what its air is and what lives in it.
 * The Garden keeps its own pipeline (`diorama/stageMesh.ts`) and has no row.
 */

import type { BufferGeometry, Scene } from 'three';

import type { Stage } from '../diorama/dioramaRules';
import type { StageArt } from '../diorama/stageArt';
import type { Sparks } from '../look/life/Sparks';
import type { AirSpec } from './airSpec';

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
  readonly enter?: (() => void) | undefined;
  readonly air: AirSpec;
  /** Small friends in the scenery (never targets). */
  readonly life?: ((scene: Scene, sparks: Sparks, low: boolean) => AmbientLike) | undefined;
}

type Fetch = () => Promise<PlaceStage>;

/** A place's row before its code is here: asking for the art fetches it. The art is always asked for first (`diorama/stageArt.ts`), so the set, the air and the life are there by the time the stage is built. */
class LazyStage implements PlaceStage {
  private _row: PlaceStage | null = null;
  private _asked: Promise<PlaceStage> | null = null;

  constructor(
    readonly id: string,
    private readonly _fetch: Fetch,
  ) {}

  /** Fetches the code (once; a fetch that failed is tried again the next time it is asked for). */
  code(): Promise<PlaceStage> {
    this._asked ??= this._fetch().then(
      (row) => (this._row = row),
      (err: unknown) => {
        this._asked = null;
        throw err;
      },
    );
    return this._asked;
  }

  async art(): Promise<StageArt> {
    return (await this.code()).art();
  }

  private get _here(): PlaceStage {
    if (!this._row) throw new Error(`the ${this.id} stage was asked for before its art`);
    return this._row;
  }

  geometry(s: Stage, full: boolean, art: StageArt): BufferGeometry {
    return this._here.geometry(s, full, art);
  }

  get enter(): PlaceStage['enter'] {
    return this._row?.enter;
  }

  get air(): AirSpec {
    return this._here.air;
  }

  get life(): PlaceStage['life'] {
    return this._here.life;
  }
}

/** Where each place's stage is: ONE LINE A WORLD, always a dynamic import, so a world's code is fetched only where it is played (docs/LAZY_WORLDS_2026-12-30.md). */
const FETCH: Readonly<Record<string, Fetch>> = {
  kitchen: () => import('./kitchen/kitchenStage').then((m) => m.KITCHEN_STAGE),
  toyshop: () => import('./toyshop/toyshopStage').then((m) => m.TOY_STAGE),
  workshop: () => import('./workshop/workshopStage').then((m) => m.WORKSHOP_STAGE),
  funfair: () => import('./funfair/funfairStage').then((m) => m.FUNFAIR_STAGE),
  office: () => import('./office/officeStage').then((m) => m.OFFICE_STAGE),
  bowling: () => import('./bowling/bowlingStage').then((m) => m.BOWLING_STAGE),
  disco: () => import('./disco/discoStage').then((m) => m.DISCO_STAGE),
  stadium: () => import('./stadium/stadiumStage').then((m) => m.STADIUM_STAGE),
  cricket: () => import('./cricket/cricketStage').then((m) => m.CRICKET_STAGE),
  car: () => import('./car/carStage').then((m) => m.CAR_STAGE),
  train: () => import('./train/trainStage').then((m) => m.TRAIN_STAGE),
  saloon: () => import('./saloon/saloonStage').then((m) => m.SALOON_STAGE),
  desert: () => import('./desert/desertStage').then((m) => m.DESERT_STAGE),
  jungle: () => import('./jungle/jungleStage').then((m) => m.JUNGLE_STAGE),
  dino: () => import('./dino/dinoStage').then((m) => m.DINO_STAGE),
  beach: () => import('./beach/beachStage').then((m) => m.BEACH_STAGE),
  speedboat: () => import('./speedboat/speedboatStage').then((m) => m.SPEEDBOAT_STAGE),
  sea: () => import('./sea/seaStage').then((m) => m.SEA_STAGE),
  castle: () => import('./castle/castleStage').then((m) => m.CASTLE_STAGE),
  haunted: () => import('./haunted/hauntedStage').then((m) => m.HAUNTED_STAGE),
  space: () => import('./space/spaceStage').then((m) => m.SPACE_STAGE),
  ship: () => import('./ship/shipStage').then((m) => m.SHIP_STAGE),
  mountains: () => import('./mountains/mountainsStage').then((m) => m.MOUNTAINS_STAGE),
  antarctica: () => import('./antarctica/antarcticaStage').then((m) => m.ANTARCTICA_STAGE),
};

export const PLACE_STAGES: Readonly<Record<string, LazyStage>> = Object.fromEntries(
  Object.entries(FETCH).map(([id, fetch]) => [id, new LazyStage(id, fetch)]),
);

/** Fetches the code of `place`'s stage ahead of time (nothing for the Garden). Never throws: one that cannot be had is asked for again with the art. */
export const fetchStageCode = async (place: string): Promise<void> => {
  if (Object.hasOwn(PLACE_STAGES, place)) await PLACE_STAGES[place]?.code().catch(() => undefined);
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

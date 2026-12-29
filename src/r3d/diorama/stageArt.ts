/** Fetches the stage's model and its two pictures (about 330 KB, asked for only when the stage plays). */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import type { BufferGeometry } from 'three';

import { WORLD_STAGES, worldStageOn } from '../worlds/stagePlaces';
import type { AirLook } from '../look/air/air.data';
import { ART, type PartName } from './diorama.data';
import type { Stage } from './dioramaRules';
import { flatsOf, type Flat } from './flats';
import { groundOn } from '../look/ground/ground.data';
import { bakeLawnTexture } from '../look/ground/lawnBake';
import { bakeLookTexture } from '../look/ground/lookAtlas';
import { PROP_ART } from './props.data';

/** What a place with a stage of its own brings (src/r3d/worlds/): its geometry, its air, and whether the Garden's covers and living things stand in it. */
export interface StageSpec {
  readonly geometry: (s: Stage, full: boolean) => BufferGeometry;
  readonly air: AirLook;
  readonly covers: boolean;
  readonly life: boolean;
}

export interface StageArt {
  /** Whose stage it is (the Garden's when it says nothing). */
  readonly place?: string;
  readonly spec?: StageSpec;
  readonly flats: ReadonlyMap<PartName, Flat>;
  readonly atlas: Texture;
  readonly grass: Texture;
  readonly props: Texture;
  /** The ground look's baked sheet (null with it off). */
  readonly look: Texture | null;
}

async function picture(path: string): Promise<Texture> {
  const img = new Image();
  img.src = path;
  await img.decode();
  const t = new Texture(img);
  // Painted colours go straight through: no light is worked out on them.
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

const kept = new Map<string, Promise<StageArt>>();

/** Fetched once and kept: a place comes round again. One that failed is asked for again next time. The Garden's unless `place` has a stage of its own. */
export function stageArt(place?: string): Promise<StageArt> {
  const id = worldStageOn(place) ? (place as string) : 'garden';
  let had = kept.get(id);
  if (!had) {
    had = (id === 'garden' ? loadStageArt() : (WORLD_STAGES[id]?.art() ?? loadStageArt())).catch((err: unknown) => {
      kept.delete(id);
      throw err;
    });
    kept.set(id, had);
  }
  return had;
}

async function loadStageArt(): Promise<StageArt> {
  const [file, atlas, grass, props, { MeshoptDecoder }, { readModel }] = await Promise.all([
    fetch(ART.model).then((r) =>
      r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)),
    ),
    picture(ART.atlas),
    picture(ART.grass),
    picture(PROP_ART),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    import('../models/readModel'),
  ]);
  await MeshoptDecoder.ready;
  grass.wrapS = grass.wrapT = RepeatWrapping;
  grass.anisotropy = 4;
  const look = groundOn() ? bakeLookTexture() : null;
  // The ground look bakes its own lawn over the painted tile.
  const lawn = look ? bakeLawnTexture() : null;
  const { body, ink } = readModel(file, MeshoptDecoder);
  const flats = flatsOf(body);
  body.dispose();
  ink.dispose();
  return { flats, atlas, grass: lawn ?? grass, props, look };
}

/** Fetches the stage's model and its two pictures (about 330 KB, asked for only when the stage plays). */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import { ART, type PartName } from './diorama.data';
import { flatsOf, type Flat } from './flats';
import { groundOn } from '../look/ground/ground.data';
import { setStagePlace } from '../worlds/stagePlace';
import { bakeLawnTexture } from '../look/ground/lawnBake';
import { bakeLookTexture } from '../look/ground/lookAtlas';

export interface StageArt {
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

/** Fetched once for each place and kept: a place comes round again. One that failed is asked for again next time. Standing a place up also puts its numbers in the data the stage reads. */
export function stageArt(place?: string): Promise<StageArt> {
  const id = setStagePlace(place);
  let own = kept.get(id);
  if (!own) {
    own = loadStageArt().catch((err: unknown) => {
      kept.delete(id);
      throw err;
    });
    kept.set(id, own);
  }
  return own;
}

async function loadStageArt(): Promise<StageArt> {
  const [file, atlas, grass, props, { MeshoptDecoder }, { readModel }] = await Promise.all([
    fetch(ART.model).then((r) =>
      r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)),
    ),
    picture(ART.atlas),
    picture(ART.grass),
    picture(ART.props),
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

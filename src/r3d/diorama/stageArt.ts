/** Fetches the stage's model and its two pictures (about 330 KB, asked for only when the stage plays). */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  Texture,
} from 'three';

import type { PartName } from './diorama.data';
import { activeKit, type StageKit } from '../worlds/stageKit';
import { flatsOf, type Flat } from './flats';
import { groundOn } from '../look/ground/ground.data';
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

/** Fetched once per place and kept: the Garden comes round again. One that failed is asked for again next time. */
export function stageArt(): Promise<StageArt> {
  const kit = activeKit();
  let one = kept.get(kit.id);
  if (!one) {
    one = loadStageArt(kit).catch((err: unknown) => {
      kept.delete(kit.id);
      throw err;
    });
    kept.set(kit.id, one);
  }
  return one;
}

async function loadModel(file: string): Promise<ReadonlyMap<PartName, Flat>> {
  const [buf, { MeshoptDecoder }, { readModel }] = await Promise.all([
    fetch(file).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText)))),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    import('../models/readModel'),
  ]);
  await MeshoptDecoder.ready;
  const { body, ink } = readModel(buf, MeshoptDecoder);
  const flats = flatsOf(body);
  body.dispose();
  ink.dispose();
  return flats;
}

async function loadStageArt(kit: StageKit): Promise<StageArt> {
  const [flats, atlas, grass, props] = await Promise.all([
    kit.art.model ? loadModel(kit.art.model) : Promise.resolve(new Map<PartName, Flat>()),
    picture(kit.art.atlas),
    picture(kit.art.grass),
    picture(kit.art.props),
  ]);
  grass.wrapS = grass.wrapT = RepeatWrapping;
  grass.anisotropy = 4;
  const look = groundOn() ? bakeLookTexture() : null;
  // The ground look bakes its own lawn over the painted tile.
  const lawn = look ? bakeLawnTexture() : null;
  return { flats, atlas, grass: lawn ?? grass, props, look };
}

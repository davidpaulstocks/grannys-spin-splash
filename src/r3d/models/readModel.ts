/**
 * Reads one packed launcher file into plain float geometry (no DOM, no network, unit-tested). It reads
 * only what `tools/r3d/models/pack.mjs` writes, which is why it is a page and not three's whole
 * GLTFLoader. Lengths come out in the launcher's own space: the pivot at the origin, the muzzle at
 * (0, 1, 0), z toward the eye.
 */

import { BufferAttribute, BufferGeometry } from 'three';

import type { P3 } from '../project';

/** The part of meshoptimizer's decoder this needs. */
export interface Decoder {
  decodeGltfBuffer(
    target: Uint8Array,
    count: number,
    size: number,
    source: Uint8Array,
    mode: string,
    filter?: string,
  ): void;
}

export interface ModelShape {
  /** The whole launcher in one draw: position, normal and vertex colours. */
  readonly body: BufferGeometry;
  /** The same vertices, the outlined shells only: bubbles, shines and painted lines wear no Ink. */
  readonly ink: BufferGeometry;
  /** The named empties: `muzzle`, `grip`, `grip_l`, `grip_r`, and `tie_l`, `tie_r` where a band is tied. */
  readonly points: ReadonlyMap<string, P3>;
  /** Which vertices belong to which named part (a creature's ears and wings move by themselves). */
  readonly parts: readonly ModelPart[];
}

export interface ModelPart {
  readonly name: string;
  readonly first: number;
  readonly count: number;
}

interface Packed {
  byteOffset: number;
  byteLength: number;
  byteStride: number;
  count: number;
  mode: string;
}
interface Primitive {
  indices: number;
  attributes: { POSITION: number; NORMAL: number; COLOR_0: number };
  extras: { ink: boolean };
}
interface Gltf {
  nodes: { name: string; mesh?: number; scale?: number[]; translation?: number[] }[];
  meshes: { primitives: Primitive[] }[];
  accessors: { bufferView: number; count: number; componentType: number }[];
  bufferViews: { extensions: { EXT_meshopt_compression: Packed } }[];
}

const MAGIC = 0x46546c67;
const HEADER = 20;
/** The largest whole number of each stored type: values are shares of it. */
const FULL: Readonly<Record<number, number>> = { 5120: 127, 5122: 32767, 5123: 65535 };

function numbers(type: number, buffer: ArrayBuffer): Int8Array | Int16Array | Uint16Array {
  if (type === 5120) return new Int8Array(buffer);
  return type === 5122 ? new Int16Array(buffer) : new Uint16Array(buffer);
}

export function readModel(file: ArrayBuffer, decoder: Decoder): ModelShape {
  const head = new DataView(file);
  if (file.byteLength < HEADER || head.getUint32(0, true) !== MAGIC) throw new Error('not a GLB');
  const jsonLength = head.getUint32(12, true);
  const json = JSON.parse(
    new TextDecoder().decode(new Uint8Array(file, HEADER, jsonLength)),
  ) as Gltf;
  const bin = HEADER + jsonLength + 8;

  const unpack = (index: number) => {
    const a = json.accessors[index];
    const p = a && json.bufferViews[a.bufferView]?.extensions.EXT_meshopt_compression;
    if (!a || !p) throw new Error(`no accessor ${String(index)}`);
    const out = new Uint8Array(p.count * p.byteStride);
    const source = new Uint8Array(file, bin + p.byteOffset, p.byteLength);
    decoder.decodeGltfBuffer(out, p.count, p.byteStride, source, p.mode);
    return {
      data: numbers(a.componentType, out.buffer),
      count: a.count,
      full: FULL[a.componentType] ?? 1,
    };
  };
  /** Three numbers a vertex, out of rows of four. */
  const rows = (index: number, scale: number, to: number[]): number => {
    const { data, count, full } = unpack(index);
    for (let i = 0; i < count; i++)
      for (let c = 0; c < 3; c++) to.push(((data[i * 4 + c] ?? 0) / full) * scale);
    return count;
  };

  const position: number[] = [];
  const normal: number[] = [];
  const colour: number[] = [];
  const inked: number[] = [];
  const plain: number[] = [];
  const points = new Map<string, P3>();
  const parts: ModelPart[] = [];
  let first = 0;
  for (const node of json.nodes) {
    const mesh = node.mesh === undefined ? undefined : json.meshes[node.mesh];
    if (!mesh) {
      const [x = 0, y = 0, z = 0] = node.translation ?? [];
      if (node.translation) points.set(node.name, { x, y, z });
      continue;
    }
    for (const p of mesh.primitives) {
      const list = p.extras.ink ? inked : plain;
      for (const i of unpack(p.indices).data) list.push(i + first);
      const count = rows(p.attributes.POSITION, node.scale?.[0] ?? 1, position);
      parts.push({ name: node.name, first, count });
      first += count;
      rows(p.attributes.NORMAL, 1, normal);
      rows(p.attributes.COLOR_0, 1, colour);
    }
  }

  const body = new BufferGeometry();
  body.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  body.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  body.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
  body.setIndex([...inked, ...plain]);
  const ink = new BufferGeometry();
  ink.setAttribute('position', body.getAttribute('position'));
  ink.setAttribute('normal', body.getAttribute('normal'));
  ink.setIndex(inked);
  return { body, ink, points, parts };
}

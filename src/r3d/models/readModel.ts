/**
 * Reads one packed launcher file into plain float geometry (no DOM, no network, unit-tested). It reads
 * only what `tools/r3d/models/pack.mjs` writes, which is why it is a page and not three's whole
 * GLTFLoader. Lengths come out in the launcher's own space: the pivot at the origin, the muzzle at
 * (0, 1, 0), z toward the eye.
 */

import { BufferAttribute, BufferGeometry } from 'three';

import { MOST_PARTS } from '../launcher/moves.data';
import { partCalled, type MovingPart } from '../launcher/moves';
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
  /** Its working parts, in the order `aMove` numbers them (from 1; 0 is the still body). */
  readonly parts: readonly MovingPart[];
  /** Its own shot, if the file has one: radius 1, nose to +y. */
  readonly ammo: { readonly body: BufferGeometry; readonly ink: BufferGeometry } | null;
  /** The named empties: `muzzle`, `grip`, `grip_l`, `grip_r`, and `tie_l`, `tie_r` where a band is tied. */
  readonly points: ReadonlyMap<string, P3>;
  /** Which vertices belong to which named mesh (a creature's ears and wings move by themselves). */
  readonly pieces: readonly ModelPiece[];
}

export interface ModelPiece {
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
  const points = new Map<string, P3>();
  for (const { name, mesh, translation: t } of json.nodes)
    if (mesh === undefined && t) points.set(name, { x: t[0] ?? 0, y: t[1] ?? 0, z: t[2] ?? 0 });
  const launcher = new Pile();
  const shot = new Pile();
  const parts: MovingPart[] = [];
  const pieces: ModelPiece[] = [];
  for (const node of json.nodes) {
    const mesh = node.mesh === undefined ? undefined : json.meshes[node.mesh];
    if (!mesh) continue;
    const pile = node.name === 'ammo' ? shot : launcher;
    const part = partCalled(node.name, (of) => points.get(of) ?? NOWHERE);
    if (part) parts.push(part);
    for (const p of mesh.primitives) {
      const first = pile.count;
      pile.add(
        unpack(p.indices).data,
        p.extras.ink,
        unpack(p.attributes.POSITION),
        node.scale?.[0] ?? 1,
        unpack(p.attributes.NORMAL),
        unpack(p.attributes.COLOR_0),
        part ? parts.length : 0,
      );
      if (pile === launcher) pieces.push({ name: node.name, first, count: pile.count - first });
    }
  }
  if (parts.length > MOST_PARTS) throw new Error('too many working parts');
  return {
    ...launcher.shapes(),
    parts,
    pieces,
    ammo: shot.count === 0 ? null : shot.shapes(),
    points,
  };
}

const NOWHERE: P3 = { x: 0, y: 0, z: 0 };

interface Rows {
  readonly data: ArrayLike<number>;
  readonly count: number;
  readonly full: number;
}

/** Primitives poured together into one shape and its outlined share. */
class Pile {
  private readonly _position: number[] = [];
  private readonly _normal: number[] = [];
  private readonly _colour: number[] = [];
  private readonly _stroke: number[] = [];
  private readonly _move: number[] = [];
  private readonly _inked: number[] = [];
  private readonly _plain: number[] = [];

  /** How many vertices so far. */
  get count(): number {
    return this._move.length;
  }

  add(
    index: ArrayLike<number>,
    ink: boolean,
    position: Rows,
    scale: number,
    normal: Rows,
    colour: Rows,
    move: number,
  ): void {
    const first = this._move.length;
    const list = ink ? this._inked : this._plain;
    for (const i of Array.from(index)) list.push(i + first);
    three(position, scale, this._position);
    three(normal, 1, this._normal);
    three(colour, 1, this._colour);
    for (let i = 0; i < position.count; i++) {
      // The look rides in the colour's spare number.
      this._stroke.push(1, 0, 0, colour.data[i * 4 + 3] ?? 0);
      this._move.push(move);
    }
  }

  shapes(): { body: BufferGeometry; ink: BufferGeometry } {
    const body = new BufferGeometry();
    const put = (name: string, of: readonly number[], n: number): void =>
      void body.setAttribute(name, new BufferAttribute(new Float32Array(of), n));
    put('position', this._position, 3);
    put('normal', this._normal, 3);
    put('color', this._colour, 3);
    put('aStroke', this._stroke, 4);
    put('aMove', this._move, 1);
    body.setIndex([...this._inked, ...this._plain]);
    const ink = new BufferGeometry();
    for (const n of ['position', 'normal', 'aMove']) ink.setAttribute(n, body.getAttribute(n));
    ink.setIndex(this._inked);
    return { body, ink };
  }
}

/** Three numbers a vertex, out of rows of four. */
function three({ data, count, full }: Rows, scale: number, to: number[]): void {
  for (let i = 0; i < count; i++)
    for (let c = 0; c < 3; c++) to.push(((data[i * 4 + c] ?? 0) / full) * scale);
}

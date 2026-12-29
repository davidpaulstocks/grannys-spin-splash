/**
 * Packs a raw Blender GLB into the small one the game loads: weld, quantise, reorder and
 * meshopt-encode (EXT_meshopt_compression + KHR_mesh_quantization). Named parts stay separate nodes
 * and the named points (muzzle, grips, ties) stay empties. Same bytes in, same bytes out.
 */
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { readShells } from './shells.mjs';

const EXTENSIONS = ['EXT_meshopt_compression', 'KHR_mesh_quantization'];
const pad4 = (n) => (n + 3) & ~3;
const bytesOf = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);

const READERS = {
  5121: [1, (v, o) => v.getUint8(o), 255],
  5123: [2, (v, o) => v.getUint16(o, true), 65535],
  5125: [4, (v, o) => v.getUint32(o, true), 1],
  5126: [4, (v, o) => v.getFloat32(o, true), 1],
};
const WIDTH = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 };

/** Splits a GLB into its JSON and a function that reads one accessor as rows of numbers. */
export function readGlb(buffer) {
  const jsonLength = buffer.readUInt32LE(12);
  const json = JSON.parse(buffer.subarray(20, 20 + jsonLength).toString());
  const bin = buffer.subarray(28 + jsonLength);
  const view = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const rows = (index) => {
    const a = json.accessors[index];
    const bv = json.bufferViews[a.bufferView];
    const [size, read, max] = READERS[a.componentType];
    const n = WIDTH[a.type];
    const stride = bv.byteStride ?? size * n;
    const base = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return Array.from({ length: a.count }, (_, i) =>
      Array.from(
        { length: n },
        (_, c) => read(view, base + i * stride + c * size) / (a.normalized ? max : 1),
      ),
    );
  };
  return { json, rows };
}

/** One part, quantised, welded on its quantised values and put in cache order. */
function quantise(part, tris, extent) {
  const seen = new Map();
  const pos = [];
  const nor = [];
  const col = [];
  const used = new Set(tris.flat());
  const remap = part.pos.map((p, i) => {
    if (!used.has(i)) return -1;
    const q = p.map((v) => Math.round((v / extent) * 32767));
    const n = part.nor[i].map((v) => Math.round(v * 127));
    const c = part.col[i].slice(0, 3).map((v) => Math.round(Math.min(1, Math.max(0, v)) * 65535));
    // Its look (LOOKS in kit.py) rides in the spare fourth number: three.js never reads it.
    const look = Math.round((part.col[i][3] ?? 0) * 100);
    const key = [q, n, c, look].join();
    if (!seen.has(key)) {
      seen.set(key, seen.size);
      pos.push(...q, 0);
      nor.push(...n, 0);
      col.push(...c, look);
    }
    return seen.get(key);
  });
  const index = [];
  for (const t of tris) {
    const [a, b, c] = t.map((i) => remap[i]);
    if (a !== b && b !== c && c !== a) index.push(a, b, c);
  }
  const idx = new Uint32Array(index);
  const [order, unique] = MeshoptEncoder.reorderMesh(idx, true, true);
  const place = (from, Type) => {
    const out = new Type(unique * 4);
    order.forEach((to, i) => {
      if (to !== 0xffffffff) out.set(from.slice(i * 4, i * 4 + 4), to * 4);
    });
    return out;
  };
  return {
    idx: new Uint16Array(idx),
    pos: place(pos, Int16Array),
    nor: place(nor, Int8Array),
    col: place(col, Uint16Array),
    count: unique,
  };
}

function bounds(pos) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  pos.forEach((v, i) => {
    if (i % 4 === 3) return;
    min[i % 4] = Math.min(min[i % 4], v);
    max[i % 4] = Math.max(max[i % 4], v);
  });
  return { min, max };
}

function assemble(json, chunks, size) {
  const bin = Buffer.alloc(pad4(size));
  for (const c of chunks) bin.set(c.bytes, c.at);
  const text = Buffer.from(JSON.stringify(json));
  const js = Buffer.concat([text, Buffer.alloc(pad4(text.length) - text.length, 0x20)]);
  const head = Buffer.alloc(20);
  [0x46546c67, 2, 28 + js.length + bin.length, js.length, 0x4e4f534a].forEach((v, i) =>
    head.writeUInt32LE(v, i * 4),
  );
  const binHead = Buffer.alloc(8);
  binHead.writeUInt32LE(bin.length, 0);
  binHead.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, js, binHead, bin]);
}

/** Raw Blender GLB in, packed GLB and its measurements out. */
export async function pack(buffer, name) {
  await MeshoptEncoder.ready;
  const { json, rows } = readGlb(buffer);
  const parts = [];
  const points = [];
  const faults = { bad: 0, open: 0, shells: 0 };
  for (const node of [...json.nodes].sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (node.mesh === undefined) {
      points.push({
        name: node.name,
        translation: (node.translation ?? [0, 0, 0]).map((v) => Math.round(v * 1e4) / 1e4),
      });
      continue;
    }
    const prim = json.meshes[node.mesh].primitives[0];
    const flat = rows(prim.indices).flat();
    const tris = Array.from({ length: flat.length / 3 }, (_, i) => flat.slice(i * 3, i * 3 + 3));
    const part = {
      name: node.name,
      pos: rows(prim.attributes.POSITION),
      nor: rows(prim.attributes.NORMAL),
      col: rows(prim.attributes.COLOR_0),
    };
    const { ink, plain, ...shells } = readShells(part.pos, tris);
    for (const k of Object.keys(faults)) faults[k] += shells[k];
    parts.push({ ...part, ink, plain });
  }
  const extent = Math.fround(Math.max(...parts.flatMap((p) => p.pos.flat().map(Math.abs))));
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let size = 0;
  let fallback = 0;
  const add = (data, count, stride, mode, accessor) => {
    const bytes = MeshoptEncoder.encodeGltfBuffer(bytesOf(data), count, stride, mode);
    const at = pad4(size);
    chunks.push({ at, bytes });
    size = at + bytes.length;
    const byteOffset = pad4(fallback);
    fallback = byteOffset + count * stride;
    const triangles = mode === 'TRIANGLES';
    bufferViews.push({
      buffer: 1,
      byteOffset,
      byteLength: count * stride,
      ...(triangles ? {} : { byteStride: stride }),
      target: triangles ? 34963 : 34962,
      extensions: {
        EXT_meshopt_compression: {
          buffer: 0,
          byteOffset: at,
          byteLength: bytes.length,
          byteStride: stride,
          count,
          mode,
        },
      },
    });
    accessors.push({ bufferView: bufferViews.length - 1, count, ...accessor });
    return accessors.length - 1;
  };
  let triangles = 0;
  let inked = 0;
  let shot = 0;
  const primitive = (part, ink) => {
    const q = quantise(part, ink ? part.ink : part.plain, extent);
    if (part.name === 'ammo') shot += q.idx.length / 3;
    else triangles += q.idx.length / 3;
    if (ink && part.name !== 'ammo') inked += q.idx.length / 3;
    return {
      extras: { ink },
      indices: add(q.idx, q.idx.length, 2, 'TRIANGLES', { componentType: 5123, type: 'SCALAR' }),
      attributes: {
        POSITION: add(q.pos, q.count, 8, 'ATTRIBUTES', {
          componentType: 5122,
          normalized: true,
          type: 'VEC3',
          ...bounds(q.pos),
        }),
        NORMAL: add(q.nor, q.count, 4, 'ATTRIBUTES', {
          componentType: 5120,
          normalized: true,
          type: 'VEC3',
        }),
        COLOR_0: add(q.col, q.count, 8, 'ATTRIBUTES', {
          componentType: 5123,
          normalized: true,
          type: 'VEC3',
        }),
      },
    };
  };
  const meshes = parts.map((part) => ({
    name: part.name,
    primitives: [true, false]
      .filter((ink) => (ink ? part.ink : part.plain).length > 0)
      .map((ink) => primitive(part, ink)),
  }));
  const nodes = [
    { name, children: [...parts, ...points].map((_, i) => i + 1) },
    ...parts.map((p, mesh) => ({ name: p.name, mesh, scale: [extent, extent, extent] })),
    ...points,
  ];
  const out = {
    asset: { version: '2.0', generator: 'tools/r3d/build-models.mjs' },
    extensionsUsed: EXTENSIONS,
    extensionsRequired: EXTENSIONS,
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes,
    meshes,
    accessors,
    bufferViews,
    buffers: [
      { byteLength: pad4(size) },
      { byteLength: pad4(fallback), extensions: { EXT_meshopt_compression: { fallback: true } } },
    ],
  };
  return {
    glb: assemble(out, chunks, size),
    triangles,
    inked,
    shot,
    parts: parts.map((p) => p.name),
    points: points.map((p) => p.name),
    faults,
  };
}

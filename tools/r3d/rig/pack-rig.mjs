/**
 * Packs a raw Blender GLB of a skinned creature into the small one the game loads: one welded mesh, positions
 * and normals and colours quantised, one bone and weight 1 for every vertex, the clips cut down to the keys
 * that matter and their rotations stored as 16-bit numbers, the mesh meshopt-encoded. Same bytes in, same
 * bytes out. Reuses the launchers' reader and shell sorter (tools/r3d/models).
 */
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { readGlb } from '../models/pack.mjs';
import { readShells } from '../models/shells.mjs';

const EXTENSIONS = ['EXT_meshopt_compression', 'KHR_mesh_quantization'];
const pad4 = (n) => (n + 3) & ~3;
const bytesOf = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
/** Largest rotation error (a quaternion's own numbers) and shift (the box's own units) a dropped key may cause. */
const ROT_TOL = 0.006;
const MOVE_TOL = 0.0015;

/** Keys that a straight line between their neighbours would not reproduce, plus both ends. */
export function thin(times, rows, tol) {
  const keep = times.map((_, i) => i);
  const err = (a, i, b) => {
    const k = (times[i] - times[a]) / (times[b] - times[a]);
    return Math.max(...rows[i].map((v, c) => Math.abs(v - (rows[a][c] + (rows[b][c] - rows[a][c]) * k))));
  };
  for (let again = true; again; ) {
    again = false;
    for (let j = 1; j < keep.length - 1; j++) {
      if (err(keep[j - 1], keep[j], keep[j + 1]) < tol) {
        keep.splice(j, 1);
        again = true;
        break;
      }
    }
  }
  return keep;
}

/** `shareTimes`: clips whose keys fall on the same frames share one list of times (a boss has many bones). */
export async function packRig(buffer, name, shareTimes = false) {
  await MeshoptEncoder.ready;
  const { json, rows } = readGlb(buffer);
  const node = json.nodes.findIndex((n) => n.mesh !== undefined);
  const skin = json.skins[json.nodes[node].skin];
  const prim = json.meshes[json.nodes[node].mesh].primitives[0];
  const pos = rows(prim.attributes.POSITION);
  const nor = rows(prim.attributes.NORMAL);
  const col = rows(prim.attributes.COLOR_0);
  const jts = rows(prim.attributes.JOINTS_0).map((r) => r.map((v) => Math.round(v)));
  const wts = rows(prim.attributes.WEIGHTS_0);
  const flat = rows(prim.indices).flat();
  const tris = Array.from({ length: flat.length / 3 }, (_, i) => flat.slice(i * 3, i * 3 + 3));
  const { ink, plain, bad, open, shells } = readShells(pos, tris);
  // Each set (outlined shells, painted details) welded on its quantised values, with the bone, and put in cache order; the two share one pile of vertices.
  const bone = (i) => jts[i][wts[i].indexOf(Math.max(...wts[i]))];
  const piles = [];
  const quantise = (set) => {
    const seen = new Map();
    const v = { pos: [], nor: [], col: [], joint: [] };
    const remap = pos.map((p, i) => {
      const q = p.map((x) => Math.round(x * 32767));
      const n = nor[i].map((x) => Math.round(x * 127));
      const c = col[i].slice(0, 3).map((x) => Math.round(Math.min(1, Math.max(0, x)) * 65535));
      const look = Math.round((col[i][3] ?? 0) * 100);
      const j = bone(i);
      const key = [q, n, c, look, j].join();
      if (!seen.has(key)) {
        seen.set(key, seen.size);
        v.pos.push(...q, 0);
        v.nor.push(...n, 0);
        v.col.push(...c, look);
        v.joint.push(j, 0, 0, 0);
      }
      return seen.get(key);
    });
    const index = [];
    for (const t of set) {
      const [a, b, c] = t.map((i) => remap[i]);
      if (a !== b && b !== c && c !== a) index.push(a, b, c);
    }
    // Only what this set uses survives the reorder.
    const keep = new Set(index);
    const idx = new Uint32Array(index);
    const [order, unique] = MeshoptEncoder.reorderMesh(idx, true, true);
    const place = (from, Type) => {
      const o = new Type(unique * 4);
      order.forEach((to, i) => {
        if (to !== 0xffffffff && keep.has(i)) o.set(from.slice(i * 4, i * 4 + 4), to * 4);
      });
      return o;
    };
    return {
      idx,
      count: unique,
      pos: place(v.pos, Int16Array),
      nor: place(v.nor, Int8Array),
      col: place(v.col, Uint16Array),
      joint: place(v.joint, Uint8Array),
    };
  };
  for (const set of [ink, plain]) piles.push(quantise(set));
  const unique = piles[0].count + piles[1].count;
  const cat = (name, Type) => {
    const o = new Type(unique * 4);
    o.set(piles[0][name], 0);
    o.set(piles[1][name], piles[0].count * 4);
    return o;
  };
  const P = cat('pos', Int16Array);
  const N = cat('nor', Int8Array);
  const C = cat('col', Uint16Array);
  const J = cat('joint', Uint8Array);
  const idx = new Uint16Array([...piles[0].idx, ...Array.from(piles[1].idx, (v) => v + piles[0].count)]);
  const inkIndices = piles[0].idx.length;
  const W = new Uint8Array(unique * 4);
  for (let i = 0; i < unique; i++) W[i * 4] = 255;

  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let size = 0;
  let fallback = 0;
  const raw = (bytes, view = {}) => {
    const at = pad4(size);
    chunks.push({ at, bytes: bytesOf(bytes) });
    size = at + bytes.byteLength;
    bufferViews.push({ buffer: 0, byteOffset: at, byteLength: bytes.byteLength, ...view });
    return bufferViews.length - 1;
  };
  const meshopt = (data, count, stride, mode, accessor) => {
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
        EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: bytes.length, byteStride: stride, count, mode },
      },
    });
    accessors.push({ bufferView: bufferViews.length - 1, count, ...accessor });
    return accessors.length - 1;
  };
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  P.forEach((v, i) => {
    if (i % 4 === 3) return;
    min[i % 4] = Math.min(min[i % 4], v);
    max[i % 4] = Math.max(max[i % 4], v);
  });
  const attributes = {
    POSITION: meshopt(P, unique, 8, 'ATTRIBUTES', { componentType: 5122, normalized: true, type: 'VEC3', min, max }),
    NORMAL: meshopt(N, unique, 4, 'ATTRIBUTES', { componentType: 5120, normalized: true, type: 'VEC3' }),
    COLOR_0: meshopt(C, unique, 8, 'ATTRIBUTES', { componentType: 5123, normalized: true, type: 'VEC3' }),
    JOINTS_0: meshopt(J, unique, 4, 'ATTRIBUTES', { componentType: 5121, type: 'VEC4' }),
    WEIGHTS_0: meshopt(W, unique, 4, 'ATTRIBUTES', { componentType: 5121, normalized: true, type: 'VEC4' }),
  };
  const indices = meshopt(idx, idx.length, 2, 'TRIANGLES', { componentType: 5123, type: 'SCALAR' });

  const ibm = rows(skin.inverseBindMatrices).flat();
  accessors.push({ bufferView: raw(new Float32Array(ibm)), componentType: 5126, count: skin.joints.length, type: 'MAT4' });
  const ibmAccessor = accessors.length - 1;

  // Clips: no scale, nothing that never moves, only the keys that matter.
  const animations = [];
  let keys = 0;
  const lists = new Map();
  for (const a of json.animations) {
    const channels = [];
    const samplers = [];
    let length = 0;
    for (const ch of a.channels) {
      const s = a.samplers[ch.sampler];
      const times = rows(s.input).map((r) => r[0]);
      const vals = rows(s.output);
      // Scale is kept only where a clip really sizes a bone (a boss puts his pan away).
      if (ch.target.path === 'scale' && vals.every((v) => v.every((x) => Math.abs(x - 1) < 1e-3))) continue;
      const rest = json.nodes[ch.target.node][ch.target.path];
      const flatKey = vals.every((v) => v.every((x, c) => Math.abs(x - vals[0][c]) < 1e-5));
      if (flatKey && rest && rest.every((x, c) => Math.abs(x - vals[0][c]) < 1e-3)) continue;
      const rot = ch.target.path === 'rotation';
      // A quaternion and its negative are one turn: keep neighbours on one side so thinning is honest.
      if (rot)
        for (let i = 1; i < vals.length; i++)
          if (vals[i].reduce((s2, x, c) => s2 + x * vals[i - 1][c], 0) < 0) vals[i] = vals[i].map((x) => -x);
      const keep = flatKey ? [0] : thin(times, vals, rot ? ROT_TOL : MOVE_TOL);
      const t = new Float32Array(keep.map((i) => times[i]));
      length = Math.max(length, t.at(-1));
      const v = rot ? new Int16Array(keep.flatMap((i) => vals[i].map((x) => Math.round(x * 32767)))) : new Float32Array(keep.flatMap((i) => vals[i]));
      keys += keep.length;
      const same = t.join();
      let input = shareTimes ? lists.get(same) : undefined;
      if (input === undefined) {
        accessors.push({ bufferView: raw(t), componentType: 5126, count: t.length, type: 'SCALAR', min: [t[0]], max: [t.at(-1)] });
        input = accessors.length - 1;
        lists.set(same, input);
      }
      accessors.push({
        bufferView: raw(v),
        componentType: rot ? 5122 : 5126,
        ...(rot ? { normalized: true } : {}),
        count: keep.length,
        type: rot ? 'VEC4' : 'VEC3',
      });
      samplers.push({ input, output: accessors.length - 1, interpolation: 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: ch.target });
    }
    animations.push({ name: a.name, channels, samplers, extras: { seconds: Math.round(length * 1000) / 1000 } });
  }
  const nodes = json.nodes.map((n) => ({
    name: n.name,
    ...(n.children ? { children: n.children } : {}),
    ...(n.mesh !== undefined ? { mesh: n.mesh, skin: n.skin } : {}),
    ...(n.translation ? { translation: n.translation.map((v) => Math.round(v * 1e6) / 1e6) } : {}),
    ...(n.rotation ? { rotation: n.rotation.map((v) => Math.round(v * 1e6) / 1e6) } : {}),
  }));
  const doc = {
    asset: { version: '2.0', generator: 'tools/r3d/rig/pack-rig.mjs' },
    extensionsUsed: EXTENSIONS,
    extensionsRequired: EXTENSIONS,
    scene: 0,
    scenes: json.scenes,
    nodes,
    skins: [{ name: skin.name, joints: skin.joints, inverseBindMatrices: ibmAccessor }],
    meshes: [{ name, primitives: [{ attributes, indices, extras: { inkIndices } }] }],
    animations,
    accessors,
    bufferViews,
    buffers: [
      { byteLength: pad4(size) },
      { byteLength: pad4(fallback), extensions: { EXT_meshopt_compression: { fallback: true } } },
    ],
  };
  const bin = Buffer.alloc(pad4(size));
  for (const c of chunks) bin.set(c.bytes, c.at);
  const text = Buffer.from(JSON.stringify(doc));
  const js = Buffer.concat([text, Buffer.alloc(pad4(text.length) - text.length, 0x20)]);
  const head = Buffer.alloc(20);
  [0x46546c67, 2, 28 + js.length + bin.length, js.length, 0x4e4f534a].forEach((v, i) => head.writeUInt32LE(v, i * 4));
  const binHead = Buffer.alloc(8);
  binHead.writeUInt32LE(bin.length, 0);
  binHead.writeUInt32LE(0x004e4942, 4);
  return {
    glb: Buffer.concat([head, js, binHead, bin]),
    triangles: idx.length / 3,
    inked: inkIndices / 3,
    vertices: unique,
    bones: skin.joints.length,
    clips: animations.map((a) => `${a.name} ${a.extras.seconds}s`),
    keys,
    faults: { bad, open, shells },
  };
}

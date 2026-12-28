// Writes a GLB with EXT_meshopt_compression + KHR_mesh_quantization. Positions int16, normals int8, uvs uint16 (all normalized).
import { MeshoptEncoder } from 'meshoptimizer';

const pad4 = (n) => (n + 3) & ~3;

function streams(p, extent) {
  const n = p.pos.length;
  const pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), uv = new Uint16Array(n * 2);
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const q = Math.round((p.pos[i][j] / extent) * 32767); pos[i * 4 + j] = q; mn[j] = Math.min(mn[j], q); mx[j] = Math.max(mx[j], q);
    nor[i * 4 + j] = Math.round(p.nor[i][j] * 127);
  }
  for (let i = 0; i < n; i++) { uv[i * 2] = Math.round(Math.min(1, Math.max(0, p.uv[i][0])) * 65535); uv[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, p.uv[i][1])) * 65535); }
  return { n, pos, nor, uv, mn, mx };
}

/** @param prims [{name, mat, prim}] @param extra extras object stored on the node */
export async function writeGlb(prims, material, extra) {
  await MeshoptEncoder.ready;
  let extent = 0;
  for (const { prim } of prims) for (const p of prim.pos) extent = Math.max(extent, ...p.map(Math.abs));
  extent = Math.fround(Math.ceil(extent * 1e4) / 1e4);
  const chunks = [], views = [], accessors = [], primitives = [];
  let off = 0, fb = 0;
  const addView = (bytes, count, stride, mode, target) => {
    const o = pad4(off); chunks.push({ o, bytes }); off = o + bytes.length;
    const f = pad4(fb); fb = f + count * stride;
    views.push({ buffer: 1, byteOffset: f, byteLength: count * stride, ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}), target,
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: o, byteLength: bytes.length, byteStride: stride, count, mode, filter: 'NONE' } } });
    return views.length - 1;
  };
  prims.forEach(({ prim, mat }) => {
    // reorder for compression, then remap vertices
    const idx = new Uint32Array(prim.idx);
    const [remap, unique] = MeshoptEncoder.reorderMesh(idx, true, true);
    const s0 = streams(prim, extent);
    const remapped = (arr, k) => { const o = new arr.constructor(unique * k); for (let i = 0; i < s0.n; i++) if (remap[i] !== 0xffffffff) o.set(arr.subarray(i * k, i * k + k), remap[i] * k); return o; };
    const pos = remapped(s0.pos, 4), nor = remapped(s0.nor, 4), uv = remapped(s0.uv, 2);
    const u8 = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    const i16 = new Uint16Array(idx);
    const vi = addView(MeshoptEncoder.encodeIndexBuffer(u8(i16), i16.length, 2), i16.length, 2, 'TRIANGLES', 34963);
    const vp = addView(MeshoptEncoder.encodeVertexBuffer(u8(pos), unique, 8), unique, 8, 'ATTRIBUTES', 34962);
    const vn = addView(MeshoptEncoder.encodeVertexBuffer(u8(nor), unique, 4), unique, 4, 'ATTRIBUTES', 34962);
    const vu = addView(MeshoptEncoder.encodeVertexBuffer(u8(uv), unique, 4), unique, 4, 'ATTRIBUTES', 34962);
    const a = accessors.length;
    accessors.push({ bufferView: vi, componentType: 5123, count: i16.length, type: 'SCALAR' });
    accessors.push({ bufferView: vp, componentType: 5122, normalized: true, count: unique, type: 'VEC3', min: s0.mn, max: s0.mx });
    accessors.push({ bufferView: vn, componentType: 5120, normalized: true, count: unique, type: 'VEC3' });
    accessors.push({ bufferView: vu, componentType: 5123, normalized: true, count: unique, type: 'VEC2' });
    primitives.push({ attributes: { POSITION: a + 1, NORMAL: a + 2, TEXCOORD_0: a + 3 }, indices: a, material: mat, mode: 4 });
  });
  const total = pad4(off), bin = Buffer.alloc(total);
  for (const c of chunks) bin.set(c.bytes, c.o);
  const json = {
    asset: { version: '2.0', generator: 'granny relief-build' },
    extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'],
    scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: 'relief', mesh: 0, scale: [extent, extent, extent], extras: extra }],
    meshes: [{ name: 'relief', primitives }],
    materials: material, accessors, bufferViews: views,
    buffers: [{ byteLength: total }, { byteLength: pad4(fb), extensions: { EXT_meshopt_compression: { fallback: true } } }],
  };
  let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc(pad4(js.length) - js.length, 0x20)]);
  const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + total, 8);
  jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4); bh.writeUInt32LE(total, 0); bh.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, jh, js, bh, bin]);
}

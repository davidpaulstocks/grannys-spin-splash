/**
 * Builds the Toy Shop's and the Funfair's villains as rigs (docs/BOSS3D_B_2026-12-30.md): `node tools/r3d/rig/build-boss-b.mjs`.
 * The same road as `build-rig.mjs` with a boss's own limits: 136 KB (a third of it once gzipped), 5,200 triangles, 26 bones. BLENDER names the Blender.
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { packRig } from './pack-rig.mjs';

const MAX = { bytes: 136 * 1024, triangles: 5200, bones: 26 };
const BLENDER = process.env.BLENDER ?? '/opt/homebrew/bin/blender';
const here = dirname(fileURLToPath(import.meta.url));
const run = promisify(execFile);
const ids = process.argv.length > 2 ? process.argv.slice(2) : ['jack_rig', 'grimm_rig'];
for (const id of ids) {
  const scratch = await mkdtemp(join(tmpdir(), 'r3d-boss-'));
  try {
    const raw = join(scratch, `${id}.glb`);
    await run(BLENDER, ['--background', '--factory-startup', '--python-exit-code', '1', '--python', join(here, `${id}.py`), '--', raw], {
      env: { ...process.env, PYTHONHASHSEED: '0', PYTHONDONTWRITEBYTECODE: '1' },
      maxBuffer: 1 << 24,
    });
    const r = await packRig(await readFile(raw), id);
    await writeFile(join(here, `../../../public/r3d/creatures/${id}.glb`), r.glb);
    const over = r.glb.length > MAX.bytes || r.triangles > MAX.triangles || r.bones > MAX.bones || r.faults.bad > 0;
    const hash = createHash('sha256').update(r.glb).digest('hex').slice(0, 16);
    console.info(
      `${over ? 'FAIL' : 'ok  '} ${id} ${r.triangles} tris (+${r.inked} outlined), ${r.vertices} vertices, ${r.bones} bones, ${r.keys} keys in ${r.clips.join(', ')}; ${r.glb.length} bytes; shells ${r.faults.shells} (open ${r.faults.open}, inside out ${r.faults.bad}); ${hash}`,
    );
    if (over) process.exitCode = 1;
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

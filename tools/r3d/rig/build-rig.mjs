/**
 * Builds a skinned creature: draws it in Blender (tools/r3d/rig/<id>.py), packs it (pack-rig.mjs) and writes
 * public/r3d/creatures/<id>.glb. Usage: `node tools/r3d/rig/build-rig.mjs crowling`; BLENDER names another Blender.
 * Fails over 64 KB, 2,600 triangles or 12 bones (a boss: 128 KB, 5,200 and 24).
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { packRig } from './pack-rig.mjs';

const GANG = { bytes: 64 * 1024, triangles: 2600, bones: 12 };
/** A place's villain: one on the stage at a time, and the biggest body on it. */
const BOSS = { bytes: 128 * 1024, triangles: 5200, bones: 24 };
const BOSSES = ['chef_rig', 'rivet_rig'];
const BLENDER = process.env.BLENDER ?? '/Applications/Blender.app/Contents/MacOS/Blender';
const here = dirname(fileURLToPath(import.meta.url));
const run = promisify(execFile);
const id = process.argv[2] ?? 'crowling';
const MAX = BOSSES.includes(id) ? BOSS : GANG;
const scratch = await mkdtemp(join(tmpdir(), 'r3d-rig-'));
try {
  const raw = join(scratch, `${id}.glb`);
  await run(BLENDER, ['--background', '--factory-startup', '--python-exit-code', '1', '--python', join(here, `${id}.py`), '--', raw], {
    env: { ...process.env, PYTHONHASHSEED: '0', PYTHONDONTWRITEBYTECODE: '1' },
    maxBuffer: 1 << 24,
  });
  const r = await packRig(await readFile(raw), id, MAX === BOSS);
  const dir = join(here, '../../../public/r3d/creatures');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${id}.glb`), r.glb);
  const over = r.glb.length > MAX.bytes || r.triangles > MAX.triangles || r.bones > MAX.bones || r.faults.bad > 0;
  const hash = createHash('sha256').update(r.glb).digest('hex').slice(0, 16);
  console.info(
    `${over ? 'FAIL' : 'ok  '} ${id} ${r.triangles} tris (+${r.inked} outlined), ${r.vertices} vertices, ${r.bones} bones, ${r.keys} keys in ${r.clips.join(', ')}; ${r.glb.length} bytes; shells ${r.faults.shells} (open ${r.faults.open}, inside out ${r.faults.bad}); ${hash}`,
  );
  if (over) process.exitCode = 1;
} finally {
  await rm(scratch, { recursive: true, force: true });
}

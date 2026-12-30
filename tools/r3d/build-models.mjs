/**
 * Builds every launcher model: draws each in Blender (`tools/r3d/models/<id>.py`, or the function of its
 * name under `@launcher` in one of `tools/r3d/models/ladder/*.py`), packs the result and
 * writes `public/r3d/models/<id>.glb`. Usage: `node tools/r3d/build-models.mjs [id ...]`; BLENDER
 * names another Blender. Fails if a model is over budget or has a shell that is inside out.
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { pack } from './models/pack.mjs';

const MAX_BYTES = 60 * 1024;
const MAX_TRIANGLES = 4000;
/** The most a launcher's own shot may have. */
const MAX_SHOT = 600;
const HELPERS = new Set(['common.py', 'kit.py', 'parts.py', 'preview.py', 'creature.py', 'singer.py', 'crow.py', 'prop.py']);
/** Models that are not launchers, and where they go. */
const ELSEWHERE = { garden_stage: '../../public/r3d/diorama', funfair_stage: '../../public/r3d/diorama' };
/** A creature's script is `c_<id>.py`; it goes to `public/r3d/creatures/<id>.glb` and is held to fewer triangles (many stand on the wall at once). */
const CREATURE = /^c_/;
const CREATURE_TRIANGLES = 1500;
/** The singers, the villain and his crow with the cage come one or two at a time, and the moths are five in one: they may have more. */
const STAR = /^c_(singer_|crow_bar$|crow_cage$|moth_squad$)/;
const BOSS = /^c_crow_bar$/;
const BOSS_TRIANGLES = 9500;
const BOSS_BYTES = 130 * 1024;
const STAR_TRIANGLES = 3600;
/** A prop's script is `p_<id>.py` (the cage, the padlock, the chest: `src/r3d/props3d/`); it goes to `public/r3d/props/<id>.glb`. */
const PROP = /^p_/;
const AT_ONCE = 4;
const BLENDER = process.env.BLENDER ?? '/Applications/Blender.app/Contents/MacOS/Blender';
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '../../public/r3d/models');
const run = promisify(execFile);

/** Which file draws each id. */
const scripts = new Map();
for (const f of (await readdir(join(here, 'models'))).filter(
  (n) => n.endsWith('.py') && !HELPERS.has(n),
))
  scripts.set(f.slice(0, -3), join(here, 'models', f));
for (const f of (await readdir(join(here, 'models/ladder'))).filter((n) => n.endsWith('.py'))) {
  const text = await readFile(join(here, 'models/ladder', f), 'utf8');
  for (const [, id] of text.matchAll(/^@launcher\ndef (\w+)\(m\)/gm))
    scripts.set(id, join(here, 'models/ladder', f));
}
const all = [...scripts.keys()].sort();
const asked = process.argv.slice(2);
const queue = asked.length > 0 ? asked : all;
const began = Date.now();
const scratch = await mkdtemp(join(tmpdir(), 'r3d-models-'));
await mkdir(outDir, { recursive: true });
let failed = false;

async function build(id) {
  const raw = join(scratch, `${id}.glb`);
  const script = scripts.get(id);
  if (!script) throw new Error(`nothing draws ${id}`);
  await run(
    BLENDER,
    [
      '--background',
      '--factory-startup',
      '--python-exit-code',
      '1',
      '--python',
      script,
      '--',
      raw,
      id,
    ],
    {
      env: { ...process.env, PYTHONHASHSEED: '0', PYTHONDONTWRITEBYTECODE: '1' },
      maxBuffer: 1 << 24,
    },
  );
  const { glb, triangles, inked, shot, faults } = await pack(await readFile(raw), id);
  const creature = CREATURE.test(id);
  const elsewhere = creature ? '../../public/r3d/creatures' : PROP.test(id) ? '../../public/r3d/props' : ELSEWHERE[id];
  const dir = elsewhere ? join(here, elsewhere) : outDir;
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${id.replace(CREATURE, '').replace(PROP, '')}.glb`), glb);
  const most = BOSS.test(id) ? BOSS_TRIANGLES : STAR.test(id) || PROP.test(id) ? STAR_TRIANGLES : creature ? CREATURE_TRIANGLES : MAX_TRIANGLES;
  const over = glb.length > (BOSS.test(id) ? BOSS_BYTES : MAX_BYTES) || triangles > most || shot > MAX_SHOT || faults.bad > 0;
  if (over) failed = true;
  const hash = createHash('sha256').update(glb).digest('hex').slice(0, 16);
  console.info(
    `${over ? 'FAIL' : 'ok  '} ${id.padEnd(22)} ${String(triangles).padStart(5)} tris (+${inked} outlined) shot ${String(shot).padStart(3)} ${String(glb.length).padStart(6)} bytes  shells ${faults.shells} (open ${faults.open}, inside out ${faults.bad})  ${hash}`,
  );
}

try {
  const waiting = [...queue];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let id = waiting.shift(); id !== undefined; id = waiting.shift()) await build(id);
    }),
  );
} finally {
  await rm(scratch, { recursive: true, force: true });
}
console.info(`${queue.length} models in ${((Date.now() - began) / 1000).toFixed(1)} s`);
if (failed) process.exitCode = 1;

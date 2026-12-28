/**
 * Tells the game and the asset log which launcher models are built: rewrites the list in
 * src/r3d/models/launcherModels.data.ts and the launcher rows of docs/R3D_ASSET_LOG.md from the files in
 * public/r3d/models/. Run it after build-models.mjs.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { MeshoptDecoder } from 'meshoptimizer';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const pictures = JSON.parse(await readFile(join(here, 'models/pictures.json'), 'utf8'));
await MeshoptDecoder.ready;

const drawn = {};
for (const f of await readdir(join(here, 'models/ladder')))
  if (f.endsWith('.py'))
    for (const [, id] of (await readFile(join(here, 'models/ladder', f), 'utf8')).matchAll(/^@launcher\ndef (\w+)\(m\)/gm))
      drawn[id] = `ladder/${f}`;

const rows = [];
for (const f of await readdir(join(root, 'public/r3d/models'))) {
  const id = f.replace('.glb', '');
  if (!pictures[id]) continue;
  const bytes = await readFile(join(root, 'public/r3d/models', f));
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());
  let [all, ink, shot] = [0, 0, 0];
  for (const n of json.nodes)
    for (const p of n.mesh === undefined ? [] : json.meshes[n.mesh].primitives) {
      const t = json.accessors[p.indices].count / 3;
      if (n.name === 'ammo') shot += t;
      else {
        all += t;
        if (p.extras.ink) ink += t;
      }
    }
  const works = json.nodes.filter((n) => n.mesh !== undefined && n.name.startsWith('mv_')).length;
  const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  rows.push({ id, rung: pictures[id].rung, line: `| ${pictures[id].rung} | ${id} | ${pictures[id].archetype} | \`tools/r3d/models/${drawn[id] ?? `${id}.py`}\` | ${all} | ${ink} | ${shot || 'its archetype’s'} | ${works} | ${bytes.length} | ${sha} |` });
}
rows.sort((a, b) => a.rung - b.rung);

const list = join(root, 'src/r3d/models/launcherModels.data.ts');
const text = await readFile(list, 'utf8');
await writeFile(list, text.replace(/MODEL_IDS = \[[^\]]*\]/, `MODEL_IDS = [\n${rows.map((r) => `  '${r.id}',\n`).join('')}]`));

const log = join(root, 'docs/R3D_ASSET_LOG.md');
const doc = await readFile(log, 'utf8');
const table = ['| rung | launcher | archetype | source file | triangles | outlined | shot | working parts | bytes | sha256 (first 16) |', '|---|---|---|---|---|---|---|---|---|---|', ...rows.map((r) => r.line)].join('\n');
await writeFile(log, doc.replace(/<!-- launchers -->[\s\S]*<!-- \/launchers -->/, () => `<!-- launchers -->\n\n${table}\n\n<!-- /launchers -->`));
console.log(rows.length, 'launchers listed');

/**
 * Writes tools/r3d/models/pictures.json: for every rung of the ladder, the painting its model is drawn over
 * (each taken as 480 px tall), where its shot sits and where its band is tied. Read by the model scripts
 * and by the contact sheet. Run it again when the ladder or a painting changes: node tools/r3d/pictures.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { build } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const carnival = join(root, 'src/scenes/carnival');
const out = join(mkdtempSync(join(tmpdir(), 'pictures-')), 'data.mjs');
await build({
  stdin: {
    contents: `export { CATALOG_TABLE } from '${carnival}/launchers/catalog.data';
      export { NEW_LAUNCHER_ART } from '${carnival}/launchers/art/newArt.data';
      export { NEW_ART_TABLE } from '${carnival}/launchers/art/newArt.data';
      export { LAUNCHER_STATES } from '${carnival}/rig/launcherStates.data';
      export { RIG_MUZZLE_Y } from '${carnival}/../show/rig/rigRules';
      export { LAUNCHER_ART } from '${carnival}/rig/launcherArt.data';
      export { LAUNCHER_STATE_FORKS } from '${carnival}/rig/launcherStateForks.data';`,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: out,
  logLevel: 'error',
});
const data = await import(pathToFileURL(out).href);
const numbers = (s) => (s === '-' ? null : s.split(/[ ,]+/).map(Number));
const fresh = new Map(
  data.NEW_ART_TABLE.trim()
    .split('\n')
    .map((l) => l.split('|').map((c) => c.trim()))
    .map((c) => [c[0], { seat: numbers(c[3]), ties: numbers(c[4]) }]),
);
const size = (file) =>
  execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', join(root, 'public', file)])
    .toString()
    .match(/\d+$/gm)
    .map(Number);
const rows = data.CATALOG_TABLE.trim()
  .split('\n')
  .map((l) => l.split('|').map((c) => c.trim()));
const pictures = {};
rows.forEach(([id, name, , payload, , , art], i) => {
  const has = (of) => existsSync(join(root, 'public', of));
  const own = has(`sprites/launchers/rig/${id}_a.webp`) || has(`sprites/rig/launchers/${id}_a.webp`);
  const from = own ? id : art;
  const near = `sprites/launchers/rig/${from}_a.webp`;
  const far = `sprites/rig/launchers/${from}_a.webp`;
  const isNew = has(near);
  const file = isNew ? near : far;
  const [w, h] = size(file);
  const tie = isNew ? fresh.get(from)?.ties?.slice(0, 4) : data.LAUNCHER_STATE_FORKS.a[from];
  const seat = isNew
    ? fresh.get(from)?.seat.slice(0, 2)
    : [data.LAUNCHER_ART[from], Math.max(0.035, tie ? (tie[1] + tie[3]) / 2 : 0.035)];
  // The game sizes a launcher by its rig's muzzle: a new painting's own seat, an old one's nearly at the top.
  const top = data.LAUNCHER_STATES[from]?.[0] ?? 0;
  const muzzle = isNew ? seat[1] : top + data.RIG_MUZZLE_Y * (1 - top);
  const width = Math.round((480 * w) / h);
  const px = (p) => p.map((v, k) => +(v * (k % 2 ? 480 : width)).toFixed(1));
  pictures[id] = {
    rung: i + 1,
    name,
    archetype: payload.split(' ')[0],
    file,
    own,
    width,
    seat: px(seat),
    muzzle: +(muzzle * 480).toFixed(1),
    // Two ties close together are a launcher with a cup, not a band.
    ties: tie && tie[2] - tie[0] > 0.2 ? px(tie) : null,
  };
});
writeFileSync(join(root, 'tools/r3d/models/pictures.json'), JSON.stringify(pictures, null, 1) + '\n');
console.log(Object.keys(pictures).length, 'launchers');

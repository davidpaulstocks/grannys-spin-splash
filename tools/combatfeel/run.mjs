/**
 * ONE command for the combat-feel acceptance table (docs/COMBAT_FEEL_2026-12-30.md section 7, work package C9).
 *   node tools/combatfeel/run.mjs [--slow | --both] [--seed=N] [--keep] [--nolock] [--strict] [--extra="&arm=x:on"] [--place=kitchen] [--tag=name]
 * Starts a vite dev server from this checkout on a free port and its own headless Chrome (390x844, device scale 2, touch, iPhone UA),
 * hand-steps the game at 60 Hz (--slow: 66 ms a frame; --both: both), measures, prints PASS / FAIL / n/a per row and writes
 *   reports/combatfeel-harness/<tag>/result.json  (machine-readable)  and  frame sheets  reports/combatfeel-harness/<tag>/*.jpg.
 * Chrome is taken one at a time through <repo>/.claude/chrome.lock (--nolock skips it; the profile and ports are our own).
 * Everything it starts is stopped by its own pid. Exit code 0 unless it could not run; with --strict, 1 if any row FAILs.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const flag = (n, d) => { const a = process.argv.find((x) => x === '--' + n || x.startsWith('--' + n + '=')); return a === undefined ? d : a.includes('=') ? a.slice(n.length + 3) : true; };
const seed = String(flag('seed', '1'));
const extra = (flag('extra', '') || '') + (flag('place', '') ? `&place=${flag('place')}` : '');
const modes = flag('both', false) ? [['phone', 16.6667], ['phone66', 66]] : flag('slow', false) ? [['phone66', 66]] : [['phone', 16.6667]];
const keep = !!flag('keep', false);
const prefix = flag('tag', '');
const frameBase = join(root, 'reports', 'combatfeel-frames');
const outBase = join(root, 'reports', 'combatfeel-harness');
const env = { ...process.env, CF_OUT: frameBase, CF_NOLOCK: flag('nolock', false) ? '1' : (process.env.CF_NOLOCK ?? '') };
const SHEETS = [['s1first_1', -100, 800], ['s2tap_1', -100, 800], ['s4miss_1', -100, 600], ['s6weak', -100, 800], ['s6final', -100, 800]];
let anyFail = false, anyError = false;
for (const [base, stepMs] of modes) {
  const tag = prefix + base;
  console.log(`\n== capture ${tag}: ${stepMs.toFixed(1)} ms a frame, seed ${seed}`);
  const cap = spawnSync(process.execPath, [join(here, 'cap.mjs'), '0', tag, `&arm=tapfirst:on${extra}`, '', `--step-ms=${stepMs}`, `--seed=${seed}`], { cwd: root, env, stdio: ['ignore', 'inherit', 'inherit'] });
  if (cap.status !== 0 || !existsSync(join(frameBase, tag, 'frames.json'))) { console.log(`capture ${tag} failed (exit ${cap.status}); frames.json ${existsSync(join(frameBase, tag, 'frames.json')) ? 'partial' : 'missing'}`); anyError = true; if (!existsSync(join(frameBase, tag, 'frames.json'))) continue; }
  const m = spawnSync('python3', [join(here, 'measure.py'), tag], { cwd: root, env, stdio: 'inherit' });
  if (m.status !== 0) { anyError = true; continue; }
  const out = join(outBase, tag); mkdirSync(out, { recursive: true });
  const res = JSON.parse(readFileSync(join(frameBase, tag, 'result.json'), 'utf8'));
  if (res.rows.some((r) => r.status === 'FAIL')) anyFail = true;
  for (const [sc, lo, hi] of SHEETS) spawnSync('python3', [join(here, 'sheet.py'), tag, sc, join(out, `${sc}.jpg`), String(lo), String(hi), stepMs > 40 ? '1' : '2', '8', '0.4'], { cwd: root, env, stdio: 'ignore' });
  spawnSync('cp', [join(frameBase, tag, 'result.json'), join(out, 'result.json')]);
  spawnSync('cp', [join(frameBase, tag, 'frames.json'), join(out, 'frames.json')]);
  console.log(`sheets and result.json: ${out}`);
  if (!keep) for (const f of readdirSync(join(frameBase, tag))) if (f.endsWith('.jpg')) rmSync(join(frameBase, tag, f));
}
process.exit(anyError ? 2 : flag('strict', false) && anyFail ? 1 : 0);

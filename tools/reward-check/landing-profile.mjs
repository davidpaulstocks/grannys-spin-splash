#!/usr/bin/env node
/** What the frame of the wheel's landing costs on a slow phone: a CPU profile from the late spin to the fuse of a first win. node tools/reward-check/landing-profile.mjs --port 5930 [--cpu 6] */
import { withBrowser, sleep, waitFor } from '../freeaim/cdp.mjs';
import { openPage, PROFILES } from '../load/cdp.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg('port', 5930)), cpu = Number(arg('cpu', 6));
await withBrowser('landing-profile', port, async (b) => {
  const { ev, s } = await openPage(b, PROFILES.phone, `http://localhost:${port}/?verb=carnival`);
  await waitFor(() => ev('!!window.__carnivalScene?.debug && window.__carnivalScene.sys.isActive()'), 180000, 'the scene');
  await sleep(4000);
  await s('Emulation.setCPUThrottlingRate', { rate: cpu });
  await ev('(() => { const c = window.__carnivalScene; c._director.phase = "boss"; c.debug().startBoss(); })()');
  await waitFor(() => ev('window.__carnivalScene._boss?.state === "fight"'), 60000, 'the fight');
  await ev(`(async () => { const c = window.__carnivalScene; for (let i = 0; i < 400 && c._boss?.state === 'fight'; i++) { c._boss.hp = Math.min(c._boss.hp, 0.5); c.debug().hurtBoss(3); await new Promise((r) => setTimeout(r, 20)); } window.__gaps = []; let l = performance.now(); const f = () => { const n = performance.now(); if (n - l > 150) window.__gaps.push([Math.round(n), Math.round(n - l)]); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); })()`);
  await waitFor(() => ev('window.__carnivalScene._freed?._p?.card?.earned?.run?.beat === "spin"'), 30000, 'the spin');
  await s('Profiler.enable'); await s('Profiler.start');
  await waitFor(() => ev('window.__reveal?.().beat === "fuse"'), 30000, 'the fuse');
  const { profile } = await s('Profiler.stop');
  const by = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) up.set(c, n.id);
  const total = new Map();
  profile.samples.forEach((id, i) => { const seen = new Set(); for (let k = id; k; k = up.get(k)) { const f = by.get(k).callFrame; const key = f.functionName + ' ' + f.url.split('/').slice(-2).join('/').split('?')[0]; if (!seen.has(key)) { seen.add(key); total.set(key, (total.get(key) ?? 0) + profile.timeDeltas[i] / 1000); } } });
  // Only what runs under the reveal's own constructor.
  const under = new Map(); profile.samples.forEach((id, i) => { const path = []; for (let k = id; k; k = up.get(k)) path.push(by.get(k).callFrame.functionName + ' ' + by.get(k).callFrame.url.split('/').pop().split('?')[0]); const at = path.findIndex((p) => /startReveal|_land /.test(p)); if (at >= 0) for (const p of new Set(path.slice(0, at))) under.set(p, (under.get(p) ?? 0) + profile.timeDeltas[i] / 1000); });
  const top = (m, n) => [...m].sort((a, c) => c[1] - a[1]).slice(0, n).forEach(([k, v]) => console.log(v.toFixed(0).padStart(6), k));
  console.log('gaps', JSON.stringify(await ev('window.__gaps'))); console.log('-- all'); top(total, 45); console.log('-- under the landing'); top(under, 40);
});

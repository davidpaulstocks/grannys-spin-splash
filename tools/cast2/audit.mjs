/**
 * Cast audit (headless Chrome, takes .claude/chrome.lock): plays the Garden from wave 1 to the boss with a keen tapper and logs
 * every creature id that is ever on the field (hittable), plus every picture key ever shown by the scene.
 *   node tools/cast2/audit.mjs <port> <tag> [extra-query]
 */
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5911);
const tag = process.argv[3] ?? 'audit';
const extra = process.argv[4] ?? '';
const prof = process.env.PROFILE ?? 'phone';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
const INSTALL = `(() => {
  const sc = window.__carnivalScene; const seen = {}; const pics = {}; const spawned = {};
  const f = sc._field;
  const orig = f.spawn.bind(f);
  f.spawn = (id, o) => { spawned[id] = (spawned[id] || 0) + 1; return orig(id, o); };
  setInterval(() => {
    for (const t of f.list) { const k = t.def.id + ' [' + t.def.kind + (t.isBoss ? ',boss' : '') + ']'; seen[k] = (seen[k] || 0) + 1; }
    for (const o of sc.children.list) {
      if (o.texture && o.visible && o.alpha > 0.05 && o.texture.key && o.texture.key !== '__DEFAULT') { const k = o.texture.key; pics[k] = (pics[k] || 0) + 1; }
    }
  }, 50);
  window.__audit = () => ({ seen, spawned, pics, fetched: performance.getEntriesByType('resource').map((e) => e.name.replace(location.origin, '')).filter((n) => ['sprites/visitors', 'sprites/regulars', 'sprites/bandleaders', 'sprites/golden'].some((k) => n.includes(k))) });
})()`;
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, s } = page;
  await sleep(3000);
  await ev(INSTALL);
  const tap = async (x, y) => {
    await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (const t of ['mousePressed', 'mouseReleased'])
      await s('Input.dispatchMouseEvent', { type: t, x, y, button: 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  };
  const t0 = Date.now();
  let bossAt = null;
  while (Date.now() - t0 < 240000) {
    const st = await ev(`(() => { const sc = window.__carnivalScene; const d = sc.debug().state();
      const l = sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer');
      const q = l[Math.floor(Math.random() * l.length)];
      const cam = sc.cameras.main; const sx = q ? (q.x - cam.worldView.x) * cam.zoom : 0;
      const r = document.querySelector('canvas').getBoundingClientRect();
      return { wave: d.wave, boss: d.boss, mode: d.mode, t: q ? { x: r.left + q.x * r.width / sc.scale.width, y: r.top + q.y * r.height / sc.scale.height } : null }; })()`);
    if (st.boss && bossAt === null) bossAt = (Date.now() - t0) / 1000;
    if (bossAt !== null && (Date.now() - t0) / 1000 - bossAt > 6) break;
    if (st.t && !st.boss) await tap(st.t.x, st.t.y);
    await sleep(180);
  }
  const res = await ev('JSON.stringify(window.__audit())');
  writeFileSync(join(root, 'reports', `cast2-${tag}-${prof}.json`), res);
  const r = JSON.parse(res);
  console.log('bossAt', bossAt, 'errors', page.errors.length);
  console.log('SEEN ON FIELD:', Object.keys(r.seen).sort().join(' | '));
  console.log('SPAWNED:', Object.keys(r.spawned).sort().join(' '));
  console.log('FETCHED:', r.fetched.map((n) => n.split('/').pop()).sort().join(' '));
  console.log('PICS:', Object.keys(r.pics).filter((k) => !/^(ui|hud|fx|bake|coin)/.test(k)).sort().join(' '));
  await page.close();
});

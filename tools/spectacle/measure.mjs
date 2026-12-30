/**
 * Spectacle measurement (headless Chrome, takes .claude/chrome.lock): plays the Garden from wave 1 to the boss with a tapper and
 * samples the field every 100 ms: live creatures, the share on screen, their apparent size (css px), how many move, motion kinds.
 *   PROFILE=phone|desk node tools/spectacle/measure.mjs <port> <tag> [extra-query]
 */
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5921);
const tag = process.argv[3] ?? 'measure';
const extra = process.argv[4] ?? '';
const prof = process.env.PROFILE ?? 'phone';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
const INSTALL = `(() => {
  const sc = window.__carnivalScene; const f = sc._field; const rows = []; const t0 = performance.now();
  const prev = new Map();
  setInterval(() => {
    const r = document.querySelector('canvas').getBoundingClientRect(); const k = r.width / sc.scale.width;
    const dbg = sc.debug().state();
    let live = 0, onscreen = 0, moving = 0, fast = 0; const sizes = []; const kinds = {};
    for (const t of f.list) {
      if (!t.alive || t.state !== 'live' || t.isBoss || t.def.kind === 'singer') continue;
      live++;
      const inside = t.x > 0 && t.x < sc.scale.width && t.y > 0 && t.y < sc.scale.height && t.image.visible && t.image.alpha > 0.3;
      if (inside) onscreen++;
      const p = prev.get(t); let sp = 0; if (p) sp = Math.hypot(t.x - p.x, t.y - p.y) / 0.1; prev.set(t, { x: t.x, y: t.y });
      if (sp > 25) moving++; if (sp > 250) fast++;
      sizes.push(Math.round(t.size * k));
      kinds[t.def.behaviour] = (kinds[t.def.behaviour] || 0) + 1;
    }
    rows.push({ t: Math.round(performance.now() - t0), wave: dbg.wave, boss: dbg.boss, live, onscreen, moving, fast, sizes, kinds });
  }, 100);
  window.__rows = () => rows;
})()`;
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, s } = page;
  await sleep(3000);
  await ev(INSTALL);
  const tap = async (x, y) => {
    await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (const t of ['mousePressed', 'mouseReleased'])
      await s('Input.dispatchMouseEvent', {
        type: t,
        x,
        y,
        button: 'left',
        buttons: t === 'mouseReleased' ? 0 : 1,
        clickCount: 1,
      });
  };
  const t0 = Date.now();
  let bossAt = null;
  while (Date.now() - t0 < 240000) {
    const st = await ev(`(() => { const sc = window.__carnivalScene; const d = sc.debug().state();
      const l = sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer');
      const q = l[Math.floor(Math.random() * l.length)];
      const r = document.querySelector('canvas').getBoundingClientRect();
      return { boss: d.boss, t: q ? { x: r.left + q.x * r.width / sc.scale.width, y: r.top + q.y * r.height / sc.scale.height } : null }; })()`);
    if (st.boss && bossAt === null) bossAt = (Date.now() - t0) / 1000;
    if (bossAt !== null && (Date.now() - t0) / 1000 - bossAt > 8) break;
    if (st.t && !st.boss) await tap(st.t.x, st.t.y);
    await sleep(350);
  }
  const rows = await ev('JSON.stringify(window.__rows())').then(JSON.parse);
  writeFileSync(join(root, 'reports', `spectacle-${tag}-${prof}.json`), JSON.stringify(rows));
  const by = {};
  for (const r of rows) {
    const w = r.boss ? 'boss' : 'w' + r.wave;
    (by[w] ??= []).push(r);
  }
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
  console.log(
    'bossAt',
    bossAt,
    'errors',
    page.errors.length,
    'canvas css px per logical:',
    PROFILES[prof].w,
  );
  for (const [w, a] of Object.entries(by)) {
    const sz = a.flatMap((r) => r.sizes);
    console.log(
      w,
      'n',
      a.length,
      'live med',
      med(a.map((r) => r.live)),
      'max',
      Math.max(...a.map((r) => r.live)),
      'onscreen med',
      med(a.map((r) => r.onscreen)),
      'moving med',
      med(a.map((r) => r.moving)),
      'fast max',
      Math.max(...a.map((r) => r.fast)),
      'size css px med',
      med(sz),
      'p10',
      sz.sort((x, y) => x - y)[Math.floor(sz.length * 0.1)] ?? 0,
      'p90',
      sz[Math.floor(sz.length * 0.9)] ?? 0,
    );
  }
  await page.close();
});

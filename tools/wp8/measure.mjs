/**
 * WP8 measurement (headless Chrome, takes .claude/chrome.lock): plays the Garden from wave 1 to the boss with a tapper (a throw about every 0.9 s,
 * one in five aimed wildly) and samples every 100 ms how many creatures are in view in the open (the game's own count, `__wp8.visible()`).
 *   PROFILE=phone|desk node tools/wp8/measure.mjs <port> <tag> [extra-query]     (extra-query "&waveflow=0" is the old waves)
 * Prints: seconds from 6 s to the calm before the boss, and to the boss itself, with fewer than two in view; the longest such stretch;
 * bunches thrown and bunches seen wholly in view (and held); the boss's time. Saves reports/wp8-<tag>-<profile>.json.
 */
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5941);
const tag = process.argv[3] ?? 'wp8';
const extra = process.argv[4] ?? '';
const prof = process.env.PROFILE ?? 'phone';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
const INSTALL = `(() => {
  const sc = window.__carnivalScene; const rows = []; const t0 = performance.now();
  setInterval(() => {
    const d = sc.debug().state();
    const w = window.__wp8;
    rows.push({ t: Math.round(performance.now() - t0), wave: d.wave, boss: !!d.boss, phase: sc._director.phase, fp: sc._director._flow.phase, vis: w ? w.visible() : -1, thrown: w ? w.bunchLedger.thrown : 0, shown: w ? w.bunchLedger.shown : 0 });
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
  let n = 0;
  while (Date.now() - t0 < 300000) {
    const wild = ++n % 5 === 0;
    const st = await ev(`(() => { const sc = window.__carnivalScene; const d = sc.debug().state();
      const l = sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer' && q.x > 0 && q.x < sc.scale.width && q.y > 0 && q.y < sc.scale.height);
      const q = l[Math.floor(Math.random() * l.length)];
      const r = document.querySelector('canvas').getBoundingClientRect();
      const fx = r.width / sc.scale.width, fy = r.height / sc.scale.height;
      const wildPt = { x: r.left + (0.1 + Math.random() * 0.8) * r.width, y: r.top + (0.3 + Math.random() * 0.4) * r.height };
      return { boss: d.boss, t: ${wild} ? wildPt : q ? { x: r.left + q.x * fx, y: r.top + q.y * fy } : null }; })()`);
    if (st.boss && bossAt === null) bossAt = (Date.now() - t0) / 1000;
    if (bossAt !== null && (Date.now() - t0) / 1000 - bossAt > 4) break;
    if (st.t && !st.boss) await tap(st.t.x, st.t.y);
    await sleep(900);
  }
  const rows = await ev('JSON.stringify(window.__rows())').then(JSON.parse);
  writeFileSync(join(root, 'reports', `wp8-${tag}-${prof}.json`), JSON.stringify(rows));
  const calmAt = rows.find((r) => r.phase === 'calm')?.t ?? Infinity;
  const bossT = rows.find((r) => r.boss)?.t ?? Infinity;
  const stat = (to) => {
    const win = rows.filter((r) => r.t >= 6000 && r.t < to);
    let run = 0,
      mx = 0;
    for (const r of win) {
      r.vis < 2 ? run++ : (run = 0);
      mx = Math.max(mx, run);
    }
    return {
      seconds: win.length / 10,
      thin: win.filter((r) => r.vis < 2).length / 10,
      longest: mx / 10,
    };
  };
  const last = rows[rows.length - 1];
  const before = rows.filter((r) => r.t < bossT);
  console.log(
    JSON.stringify({
      tag,
      prof,
      errors: page.errors.length,
      calmAtS: calmAt / 1000,
      bossAtS: bossT / 1000,
      toCalm: stat(calmAt),
      toBoss: stat(bossT),
      bunchesThrown: Math.max(...before.map((r) => r.thrown)),
      bunchesShown: Math.max(...before.map((r) => r.shown)),
      last: last && last.vis,
    }),
  );
  await page.close();
});

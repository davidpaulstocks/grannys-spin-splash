/**
 * WP8 frames (headless Chrome, takes .claude/chrome.lock): plays the Garden with the measuring tapper and saves a frame the moment a bunch
 * stands wholly in view (reports/wp8-bunch-<profile>-<n>.jpg), up to three.   PROFILE=phone|desk node tools/wp8/frames.mjs <port>
 */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, root, sleep } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5942);
const prof = process.env.PROFILE ?? 'phone';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden`;
await withBrowser('wp8frames', port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, s } = page;
  await sleep(3000);
  const tap = async (x, y) => {
    await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (const t of ['mousePressed', 'mouseReleased'])
      await s('Input.dispatchMouseEvent', { type: t, x, y, button: 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  };
  let seen = 0, shots = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 150000 && shots < 3) {
    const st = await ev(`(() => { const sc = window.__carnivalScene; const d = sc.debug().state();
      const l = sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer' && q.x > 0 && q.x < sc.scale.width && q.y > 0 && q.y < sc.scale.height);
      const q = l[Math.floor(Math.random() * l.length)];
      const r = document.querySelector('canvas').getBoundingClientRect();
      return { boss: d.boss, shown: window.__wp8.bunchLedger.shown, t: q ? { x: r.left + q.x * r.width / sc.scale.width, y: r.top + q.y * r.height / sc.scale.height } : null }; })()`);
    if (st.boss) break;
    if (st.shown > seen) { seen = st.shown; await page.shot(join(root, 'reports', `wp8-bunch-${prof}-${++shots}.jpg`)); }
    else if (st.t && Math.random() < 0.35) await tap(st.t.x, st.t.y);
    await sleep(120);
  }
  console.log('frames', shots, 'errors', page.errors.length);
  await page.close();
});

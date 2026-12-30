/**
 * Frame sheet: plays the Garden's first waves with a tapper and saves 8 frames, 1.5 s apart, tiled into one jpg.
 *   PROFILE=phone|desk node tools/spectacle/sheet.mjs <port> <tag> [extra-query]
 */
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { withBrowser, openPage, PROFILES, root, sleep } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5941);
const tag = process.argv[3] ?? 'sheet';
const extra = process.argv[4] ?? '';
const prof = process.env.PROFILE ?? 'phone';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=${process.env.PLACE ?? 'garden'}${extra}`;
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, { w: 390, h: 844, scale: 2, touch: true }, `http://localhost:${port}/${F}`);
  const { ev, s, shot } = page;
  await sleep(5000);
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
  for (let i = 0; i < 8; i++) {
    for (let k = 0; k < 4; k++) {
      const st = await ev(
        `(() => { const sc = window.__carnivalScene; const l = sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer'); const q = l[Math.floor(Math.random() * l.length)]; const r = document.querySelector('canvas').getBoundingClientRect(); return q ? { x: r.left + q.x * r.width / sc.scale.width, y: r.top + q.y * r.height / sc.scale.height } : null; })()`,
      );
      if (st) await tap(st.x, st.y);
      await sleep(400);
    }
    const f = join(root, 'reports', `minions-${tag}-${prof}-f${i}.jpg`);
    await shot(f);
  }
  execSync(`python3 ${join(root, 'tools/minions/tile.py')} ${tag} ${prof}`);
  console.log('errors', page.errors.length);
  await page.close();
});

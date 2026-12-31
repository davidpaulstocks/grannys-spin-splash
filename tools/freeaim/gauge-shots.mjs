/** Power gauge frame strip: node tools/freeaim/gauge-shots.mjs <desk|phone> <port> [extra query]. Pulls a sling in steps and saves a full frame plus a crop at each fill level. */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, waitFor, root } from './cdp.mjs';
const prof = process.argv[2] ?? 'phone'; const PORT = Number(process.argv[3] ?? 5881); const extra = process.argv[4] ?? '';
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
const P = PROFILES[prof];
await withBrowser('gauge-' + prof, PORT, async (b) => {
  const pg = await openPage(b, P, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  const t = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const m = (type, x, y) => pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  const down = (x, y) => (P.touch ? t('touchStart', [{ x, y, id: 1 }]) : m('mousePressed', x, y));
  const move = (x, y) => (P.touch ? t('touchMove', [{ x, y, id: 1 }]) : pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 }));
  const up = () => (P.touch ? t('touchEnd', []) : m('mouseReleased', 0, 0));
  const ax = P.w / 2 + (process.env.AX ? Number(process.env.AX) : 0), ay = P.h * 0.72;
  const dbg = () => pg.ev('JSON.stringify(window.__powerMeterDebug && window.__powerMeterDebug())');
  const view = JSON.parse(await pg.ev('JSON.stringify({w:innerWidth,h:innerHeight})'));
  const targets = [0.02, 0.25, 0.5, 0.75, 1, 1];
  const names = ['00', '25', '50', '75', '100', 'max'];
  if (!P.touch) await m('mouseMoved', ax, ay);
  await down(ax, ay);
  let dy = 0; const out = [];
  for (let k = 0; k < targets.length; k++) {
    for (let i = 0; i < 60; i++) {
      const d = JSON.parse((await dbg()) ?? 'null');
      if (d && d.shown >= targets[k] - 0.001) break;
      if (k === 5) { await sleep(120); break; }
      dy += 6; await move(ax, ay + dy); await sleep(40);
    }
    if (k === 5) await sleep(150);
    await sleep(120);
    const d = JSON.parse(await dbg());
    const file = join(root, 'reports', 'pg', `${prof}-${names[k]}.jpg`);
    const r = await pg.s('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
    writeFileSync(file, Buffer.from(r.data, 'base64'));
    out.push({ n: names[k], dy, ...d });
  }
  console.log(JSON.stringify(out));
  // a MAX frame sequence
  for (let i = 0; i < 3; i++) { await sleep(60); const r = await pg.s('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(join(root, 'reports', 'pg', `${prof}-maxseq${i}.jpg`), Buffer.from(r.data, 'base64')); }
  await up();
  await sleep(500);
  console.log('after release', await dbg(), 'errors', pg.errors);
  await pg.close();
});

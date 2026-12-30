// A finger held mid-pull at 414x896: screenshots to see the touch ring. node tools/firstmin/ringshot.mjs --tag x [--url-extra ..]
import { withBrowser, openPage, sleep, root } from '../freeaim/cdp.mjs';
import { join } from 'node:path';
const argv = process.argv.slice(2); const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5811)); const TAG = flag('tag', 'x');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&arm=jeop:off${flag('url-extra', '')}`;
await withBrowser('firstmin-ring', PORT, async (b) => {
  const pg = await openPage(b, { w: 414, h: 896, scale: 2, touch: true }, url);
  await sleep(2500);
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1, radiusX: 18, radiusY: 18, force: 0.5 })) });
  await touch('touchStart', [{ x: 207, y: 700 }]);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: 207 - i * 6, y: 700 + i * 12 }]); await sleep(40); }
  await sleep(300); await pg.shot(join(root, 'reports', `firstmin-ring-${TAG}-held.jpg`));
  await touch('touchEnd', []); await sleep(150); await pg.shot(join(root, 'reports', `firstmin-ring-${TAG}-release.jpg`));
  await pg.close();
});

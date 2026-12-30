/** Frames: the Garden at a desktop size with a mouse parked on the lawn. node tools/mousefix/frame.mjs <w> <h> <tag> [--url-extra "&mousefix=0"] [--port 5811] */
import { withBrowser, openPage, sleep, root, waitFor } from '../freeaim/cdp.mjs';
import { join } from 'node:path';
const a = process.argv.slice(2); const flag = (n, d) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : d; };
const [w, h, tag] = [Number(a[0]), Number(a[1]), a[2]]; const PORT = Number(flag('port', 5811));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off${flag('url-extra', '')}`;
await withBrowser('mousefix-frame', PORT, async (b) => {
  const pg = await openPage(b, { w, h, scale: 1, touch: false }, url);
  await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
  await sleep(3500);
  const ts = await pg.ev('window.__carnivalScene._fire.host.hittables().filter(h=>h.kind==="target"&&h.ref&&h.r>=22).map(h=>({x:h.x,y:h.y}))');
  const pt = await pg.ev(`(()=>{const s=window.__carnivalScene,r=s.game.canvas.getBoundingClientRect(),c=s.cameras.main;const t=${JSON.stringify(ts)}[0]||{x:640,y:300};return {x:r.left+((t.x-c.worldView.x)*c.zoom/s.scale.width)*r.width,y:r.top+((t.y-c.worldView.y)*c.zoom/s.scale.height)*r.height}})()`);
  await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x - 40, y: pt.y + 6 }); await sleep(120);
  await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y }); await sleep(500);
  await pg.shot(join(root, 'reports', `wp7-${tag}-${w}x${h}.jpg`));
  console.log('errors', pg.errors.slice(0, 3));
  await pg.close();
});

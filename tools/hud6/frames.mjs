/**
 * WP6 frames: the lean HUD's coin total and level ring, and the pause card's mute, at 414x896 (touch), 1280x720 and 640x360.
 *   node tools/hud6/frames.mjs [--port 5811] [--extra "&leangold=0"]
 * Writes reports/wp6-<size>-<n>-<what>.jpg and prints the state it read at each shot.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5811));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden&arm=hud:lean&arm=jeop:off${flag('extra', '')}`;
const SIZES = { phone: { w: 414, h: 896, scale: 2, touch: true }, desk: { w: 1280, h: 720, scale: 1, touch: false }, small: { w: 640, h: 360, scale: 1, touch: false } };
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('wp6', PORT, async (b) => {
  for (const [name, p] of Object.entries(SIZES)) {
    const pg = await openPage(b, p, url);
    const out = (n, what) => join(root, 'reports', `wp6-${name}-${n}-${what}.jpg`);
    const read = (e) => pg.ev(e);
    try {
      await waitFor(() => read('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
      await sleep(2500);
      await pg.shot(out(1, 'start'));
      // throw at the field with clicks or taps for a while
      const throwAt = async (x, y) => {
        if (p.touch) {
          await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y + 80, id: 1 }] });
          await pg.s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1 }] });
          await sleep(90);
          await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else {
          await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
          await pg.s('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
          await sleep(60);
          await pg.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
        }
      };
      for (let i = 0; i < 4; i++) { await throwAt(p.w * (0.3 + 0.4 * ((i * 37) % 10) / 10), p.h * (0.3 + 0.2 * ((i * 53) % 10) / 10)); await sleep(900); }
      const lv = () => read('JSON.stringify({gold: window.__carnivalScene.debug().state().gold, lvl: window.__levelDebug.state()})');
      await read('window.__levelDebug.set(2, 1)');
      await sleep(1200);
      await pg.shot(out(2, 'gold-ring-partial'));
      console.log(name, 'partial', await lv());
      await read('window.__levelDebug.set(11, 1)');
      await sleep(1200);
      await pg.shot(out(3, 'ring-owed-mint'));
      console.log(name, 'owed', await lv());
      await read('window.__levelDebug.up()');
      await sleep(240);
      await pg.shot(out(4, 'levelup-burst'));
      await sleep(900);
      // pause card with the mute toggle
      await pg.s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await pg.s('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(900);
      await pg.shot(out(5, 'pause'));
      console.log(name, 'errors', JSON.stringify(pg.errors));
    } finally { await pg.close(); }
  }
});

/**
 * Chest check: puts the Garden's chest up (`__clarity.chest()`), takes a picture, then (desk) clicks it three times
 * and takes a picture after each. node tools/chestfix/run.mjs [desk|phone] --chest 0|1 --tag name [--port 5617]
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'desk';
const CHEST = flag('chest', '1'); const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5617));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&chest=${CHEST}`;
const out = (n) => join(root, 'reports', `chest-${TAG}-${prof}-${n}.jpg`);
await withBrowser('chestfix', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play" && !!window.__clarity'), 120000, 'play');
  await sleep(prof === 'phone' ? 9000 : 4000);
  const put = await waitFor(() => pg.ev('window.__clarity.chest()'), 20000, 'chest picture');
  await sleep(1500);
  const where = () => pg.ev(`(() => { const s = window.__carnivalScene; const l = window.__clarity.d.ledge; if (!l) return null; const m = l.middle(); const r = s.game.canvas.getBoundingClientRect(); const v = s.cameras.main.worldView; const p = { x: (m.x - v.x) / v.width * s.scale.width, y: (m.y - v.y) / v.height * s.scale.height }; return { x: r.left + p.x / s.scale.width * r.width, y: r.top + p.y / s.scale.height * r.height, stage: l.stage, hits: l._hits, inPlay: l.inPlay, hit: l.hit, things: window.__clarity.d.things().length, paid: l.paid }; })()`);
  const log = [await where()];
  await pg.shot(out(0));
  {
    for (let i = 1; i <= 4; i++) {
      const w = await where(); if (!w) break;
      for (const t of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type: t, x: w.x, y: w.y, button: t === 'mouseMoved' ? 'none' : 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
      await sleep(i === 3 ? 700 : 1200);
      await pg.shot(out(i)); log.push(await where());
    }
  }
  console.log(prof, 'chest=' + CHEST, JSON.stringify(log), 'errors', JSON.stringify(pg.errors));
  writeFileSync(join(root, 'reports', `chest-${TAG}-${prof}.json`), JSON.stringify({ log, errors: pg.errors }));
  await pg.close();
});

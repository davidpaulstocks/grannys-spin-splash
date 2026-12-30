/**
 * Controlled far-visibility measure (docs/GARDEN_FARVISIBLE_2026-12-30.md).
 *   node tools/farvisible/frozen.mjs [--port 5831] [--extra "&farvisible=0"] [--tag t]
 * Garden at 414x896. Holds six kinds of creature still at far-lane points (depth share 0.8), screenshots with them, then with them taken out
 * of the picture (alive=false for two frames), and per creature measures, over its body disc: `diff` (mean colour distance from the lawn behind
 * it, 0..441), `cover` (share of pixels that differ by more than 30), and its size on screen. Also screenshots at 0.15 s after arrival.
 * Prints one row per creature kind (median of the four positions x two rounds).
 */
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const PORT = Number(flag('port', 5831));
const TAG = flag('tag', 'fz');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&arm=jeop:off${flag('extra', '')}`;
const IDS = ['gang_pip', 'gang_mole', 'gang_slug', 'cupcake', 'balloons', 'piggy_bank'];
const DIFF = `async (a64, b64, boxes) => {
  const load = async (b) => createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob());
  const [A, B] = [await load(a64), await load(b64)]; const W = A.width, H = A.height;
  const px = (im) => { const c = new OffscreenCanvas(W, H); const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, W, H).data; };
  const [da, db] = [px(A), px(B)];
  return boxes.map((b) => { let n = 0, sum = 0, hit = 0;
    for (let y = Math.floor(b.y - b.r); y <= b.y + b.r; y++) for (let x = Math.floor(b.x - b.r); x <= b.x + b.r; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H || Math.hypot(x - b.x, y - b.y) > b.r) continue;
      const i = (y * W + x) * 4; const d = Math.hypot(da[i] - db[i], da[i + 1] - db[i + 1], da[i + 2] - db[i + 2]); n++; sum += d; if (d > 30) hit++; }
    return { id: b.id, diff: sum / n, cover: hit / n }; });
}`;
const med = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};
await withBrowser('farvisible-fz-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(
    () => pg.ev('window.__carnivalScene.debug().state().mode === "play"'),
    120000,
    'play',
  );
  await sleep(2500);
  const dpr = PROFILES.phone.scale;
  const rows = [];
  let n = 0;
  for (let round = 0; round < 2; round++) {
    for (const age of [150, 1300]) {
      const info =
        await pg.ev(`(async () => { const sc = window.__carnivalScene; const f = sc._field; const l = f.lanes;
        for (const q of f.list) if (!q.isBoss && q.def.kind !== 'singer') q.alive = false; // clear the stage of the waves for this shot
        window.__held = []; const ids = ${JSON.stringify(IDS)}; const out = [];
        const r = sc.game.canvas.getBoundingClientRect(); const kk = r.width / sc.scale.width;
        const spots = [[70, 250], [165, 300], [255, 260], [345, 310], [110, 400], [300, 420]].map(([cx, cy]) => [(cx - r.left) / kk, (cy - r.top) / kk]);
        let k = 0; for (const id of ids) { const [sx, sy] = spots[k++]; const t = f.spawn(id, { speedScale: 0.001, hpScale: 1, at: { x: sx, y: sy } }); if (t) { t.__spot = [sx, sy]; window.__held.push(t); } }
        clearInterval(window.__pin); window.__pin = setInterval(() => { for (const t of window.__held) { if (!t.alive) continue; t.m.x = t.__spot[0]; t.m.y = t.__spot[1]; t.m.vx = 0; t.m.vy = 0; } }, 16);
        window.__wasAlive = true; return window.__held.map((t) => t.def.id); })()`);
      await sleep(age);
      const boxes =
        await pg.ev(`(() => { const sc = window.__carnivalScene; const r = window.__carnivalScene.game.canvas.getBoundingClientRect(); const k = r.width / sc.scale.width;
        return window.__held.map((t) => ({ id: t.def.id, x: (r.left + t.x * k), y: (r.top + t.y * k), r: t.size * k * 0.4 })); })()`);
      if (round === 0)
        console.log(
          age,
          JSON.stringify(
            boxes.map((q) => [q.id, Math.round(q.x), Math.round(q.y), Math.round(q.r)]),
          ),
        );
      const A = await pg.s('Page.captureScreenshot', { format: 'png' });
      await pg.ev(`window.__held.forEach((t) => { t.alive = false; })`);
      await sleep(120);
      const B = await pg.s('Page.captureScreenshot', { format: 'png' });
      if (round === 0 && n++ < 2)
        writeFileSync(
          join(root, 'reports', `farvisible-fz-${TAG}-${age}.png`),
          Buffer.from(A.data, 'base64'),
        );
      const m = await pg.ev(
        `(${DIFF})(${JSON.stringify(A.data)}, ${JSON.stringify(B.data)}, ${JSON.stringify(boxes.map((b) => ({ ...b, x: b.x * dpr, y: b.y * dpr, r: b.r * dpr })))})`,
      );
      rows.push(...m.map((r, i) => ({ ...r, age, sizeCss: (boxes[i].r * 2) / 0.4 })));
      await pg.ev(`window.__held.forEach((t) => { try { t.destroy && t.destroy(); } catch {} })`);
      await sleep(300);
    }
  }
  const res = {};
  for (const age of [150, 1300])
    for (const id of IDS) {
      const v = rows.filter((r) => r.id === id && r.age === age);
      res[`${id}@${age}`] = v.length
        ? {
            diff: +med(v.map((r) => r.diff)).toFixed(1),
            cover: +med(v.map((r) => r.cover)).toFixed(2),
            sizeCss: Math.round(med(v.map((r) => r.sizeCss))),
          }
        : null;
    }
  console.log(JSON.stringify({ tag: TAG, res }, null, 1));
  console.log('errors', pg.errors);
  writeFileSync(
    join(root, 'reports', `farvisible-fz-${TAG}.json`),
    JSON.stringify({ tag: TAG, res, rows }),
  );
});

/**
 * Far-creature visibility audit (docs/GARDEN_FARVISIBLE_2026-12-30.md).
 *   node tools/farvisible/audit.mjs [--port 5811] [--secs 40] [--extra "&farvisible=0"] [--tag t]
 * Plays the Garden at 414x896 with a tapper; every 0.6 s screenshots the page and, for each live creature, measures in the picture:
 *   contrast  mean colour distance (0..441) between the creature's core disc and a ring just outside it (a ghost scores low),
 *   sat       mean saturation of the core,   alpha  the 2D image's alpha,   y  depth (share of the play area; 1 = far).
 * Prints medians for far (share >= 0.5) and near creatures and keeps a few frames in reports/.
 */
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const PORT = Number(flag('port', 5811));
const SECS = Number(flag('secs', 40));
const TAG = flag('tag', 'fv');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&arm=jeop:off${flag('extra', '')}`;
const MEASURE = `async (b64, boxes) => {
  const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
  const c = new OffscreenCanvas(img.width, img.height); const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const W = img.width, H = img.height; const data = g.getImageData(0, 0, W, H).data;
  const at = (x, y) => { x = Math.max(0, Math.min(W - 1, Math.round(x))); y = Math.max(0, Math.min(H - 1, Math.round(y))); const i = (y * W + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const sat = (p) => { const mx = Math.max(...p), mn = Math.min(...p); return mx ? (mx - mn) / mx : 0; };
  return boxes.map((b) => {
    const core = [], ring = [];
    for (let k = 0; k < 40; k++) { const a = k * 2.399; const r = Math.sqrt((k + 0.5) / 40) * b.r * 0.55; core.push(at(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r)); }
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; ring.push(at(b.x + Math.cos(a) * b.r * 1.35, b.y + Math.sin(a) * b.r * 1.35)); }
    const mean = (l) => [0, 1, 2].map((i) => l.reduce((s, p) => s + p[i], 0) / l.length);
    const rm = mean(ring); let dist = 0; for (const p of core) dist += Math.hypot(p[0] - rm[0], p[1] - rm[1], p[2] - rm[2]); dist /= core.length;
    let sd = 0; const cm = mean(core); for (const p of core) sd += Math.hypot(p[0] - cm[0], p[1] - cm[1], p[2] - cm[2]); sd /= core.length;
    return { ...b, contrast: dist, spread: sd, sat: core.reduce((s, p) => s + sat(p), 0) / core.length };
  });
}`;
const med = (a) => {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};
await withBrowser('farvisible-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(
    () => pg.ev('window.__carnivalScene.debug().state().mode === "play"'),
    120000,
    'play',
  );
  const js = flag('js', '');
  if (js) await pg.ev(js);
  const rows = [];
  const t0 = Date.now();
  let frame = 0;
  const tap = async (x, y) => {
    await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (const t of ['mousePressed', 'mouseReleased'])
      await pg.s('Input.dispatchMouseEvent', {
        type: t,
        x,
        y,
        button: 'left',
        buttons: t === 'mouseReleased' ? 0 : 1,
        clickCount: 1,
      });
  };
  while (Date.now() - t0 < SECS * 1000) {
    const list =
      await pg.ev(`(() => { window.__born = window.__born || new WeakMap(); const sc = window.__carnivalScene; const l = sc._field.lanes; const r = document.querySelector('canvas').getBoundingClientRect(); const k = r.width / sc.scale.width;
      return sc._field.list.filter((q) => q.alive && q.state === 'live' && !q.isBoss && q.def.kind !== 'singer' && q.y > 0 && q.y < sc.scale.height).map((q) => ({ id: q.def.id, x: r.left + q.x * k, y: r.top + q.y * k, r: q.size * k / 2, alpha: q.image.alpha, share: (l.bottom - q.y) / (l.bottom - l.top), age: Math.round(performance.now() - (window.__born.get(q) ?? (window.__born.set(q, performance.now()), performance.now()))) })); })()`);
    const shot = await pg.s('Page.captureScreenshot', { format: 'png' });
    const dpr = PROFILES.phone.scale;
    const boxes = list.map((q) => ({ ...q, x: q.x * dpr, y: q.y * dpr, r: q.r * dpr }));
    const m = await pg.ev(`(${MEASURE})(${JSON.stringify(shot.data)}, ${JSON.stringify(boxes)})`);
    rows.push(...m);
    if (frame % 12 === 3)
      writeFileSync(
        join(root, 'reports', `farvisible-${TAG}-f${frame}.png`),
        Buffer.from(shot.data, 'base64'),
      );
    frame++;
    const tg = list[Math.floor(Math.random() * list.length)];
    if (tg) await tap(tg.x, tg.y);
    await sleep(450);
  }
  const far = rows.filter((r) => r.share >= 0.5),
    near = rows.filter((r) => r.share < 0.5);
  const sum = (a) => ({
    n: a.length,
    contrast: med(a.map((r) => r.contrast)).toFixed(1),
    spread: med(a.map((r) => r.spread)).toFixed(1),
    sat: med(a.map((r) => r.sat)).toFixed(3),
    alpha: med(a.map((r) => r.alpha)).toFixed(2),
    p10contrast: [...a.map((r) => r.contrast)]
      .sort((x, y) => x - y)
      [Math.floor(a.length * 0.1)]?.toFixed(1),
  });
  const out = {
    tag: TAG,
    all: sum(rows),
    far: sum(far),
    near: sum(near),
    faintShare: (rows.filter((r) => r.contrast < 25).length / rows.length).toFixed(3),
  };
  const ageBin = (lo, hi) => sum(rows.filter((r) => r.age >= lo && r.age < hi));
  out.byAge = {
    '0-400ms': ageBin(0, 400),
    '400-800ms': ageBin(400, 800),
    '0.8s+': ageBin(800, 1e9),
  };
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', pg.errors);
  writeFileSync(join(root, 'reports', `farvisible-${TAG}.json`), JSON.stringify({ out, rows }));
});

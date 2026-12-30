/**
 * Fast first + big fire, seen on a phone (touch events, 390x844): the Garden's first throws as frames, the big-fire hand
 * while the player taps, then a real held pull charging and firing.   node tools/fastfirst/frames.mjs [--port 5821] [--query "&fastfirst=0"]
 * Writes reports/fastfirst-<tag>-*.jpg (frames) and prints a JSON summary.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, sleep, root } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5821)), QUERY = flag('query', ''), TAG = flag('tag', 'on');
const url = `http://localhost:${PORT}/?verb=carnival${QUERY}`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('fastfirst-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, { w: 390, h: 844, scale: 2, touch: true }, url);
  const ev = pg.ev;
  await ev(`(() => { const s = window.__carnivalScene, host = s._fire.host;
    window.__sc = (x, y) => { const r = s.game.canvas.getBoundingClientRect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
    window.__tg = () => host.hittables().filter(h => h.kind === 'target' && h.ref && h.r >= 22).map(h => ({ id: h.id, x: h.x, y: h.y, r: h.r }));
    return true; })()`);
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1, radiusX: 18, radiusY: 18, force: 0.5 })) });
  const out = { tag: TAG, flights: [], demo: null, charge: null, errors: [] };
  const state = () => ev('(()=>{const s=window.__carnivalScene;const d=s.debug().state();return {mode:d.mode,shots:d.shots,now:performance.now()}})()');
  const tapNearest = async () => {
    const list = await ev('window.__tg()');
    if (!list.length) return false;
    const m = await ev('window.__carnivalScene._fire.host.muzzle()');
    const near = [...list].sort((a, c) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(c.x - m.x, c.y - m.y))[0];
    const q = await ev(`window.__sc(${near.x},${near.y})`);
    await touch('touchStart', [{ x: q.x, y: q.y }]); await sleep(60); await touch('touchEnd', []);
    return true;
  };
  // 1: first throws, frames every ~90 ms after each of the first two taps
  let t0 = null, n = 0;
  while (n < 2) {
    const st = await state();
    if (st.mode === 'play' && t0 === null) t0 = st.now;
    if (t0 !== null && (await tapNearest())) {
      const a = Date.now();
      for (let k = 0; k < 6; k++) { await pg.shot(join(root, 'reports', `fastfirst-${TAG}-throw${n}-${String(k).padStart(2, '0')}.jpg`)); }
      out.flights.push({ throw: n, ms: Date.now() - a });
      n++;
      await sleep(1500);
    } else await sleep(100);
  }
  // 2: keep tapping until the big-fire hand shows (or 40 s)
  const stop = Date.now() + 40000; let seen = false, next = 0;
  while (Date.now() < stop && !seen) {
    if (Date.now() > next) { await tapNearest(); next = Date.now() + 1300; }
    const bf = await ev('window.__bigFire ? window.__bigFire() : null');
    if (bf?.playing) {
      seen = true; out.demo = bf;
      for (let k = 0; k < 6; k++) { await pg.shot(join(root, 'reports', `fastfirst-${TAG}-demo-${k}.jpg`)); await sleep(500); }
    }
    await sleep(120);
  }
  if (!seen) out.demo = await ev('window.__bigFire ? window.__bigFire() : null');
  // 3: a real held pull: press on the pouch, drag down, hold
  await sleep(500);
  const m = await ev('window.__carnivalScene._fire.host.muzzle()');
  const rest = await ev(`window.__sc(${m.x},${m.y + 30})`);
  await touch('touchStart', [{ x: rest.x, y: rest.y }]); await sleep(80);
  const endY = Math.min(rest.y + 320, 844 - 40);
  for (let i = 1; i <= 12; i++) { await touch('touchMove', [{ x: rest.x, y: rest.y + ((endY - rest.y) * i) / 12 }]); await sleep(40); }
  const phases = [];
  for (let k = 0; k < 8; k++) {
    await sleep(350);
    phases.push(await ev('window.__bigCharge ? window.__bigCharge() : null'));
    if (k % 2 === 0) await pg.shot(join(root, 'reports', `fastfirst-${TAG}-charge-${k}.jpg`));
  }
  await touch('touchEnd', []);
  await sleep(400);
  await pg.shot(join(root, 'reports', `fastfirst-${TAG}-fired.jpg`));
  out.charge = { phases: phases.map((p) => p && [p.phase, +p.share.toFixed(2)]), after: await ev('window.__bigCharge()'), saved: await ev('JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/granny|splash/i.test(k))||"")||"{}").chargeBlasts ?? null') };
  out.errors = pg.errors.slice(0, 3);
  writeFileSync(join(root, 'reports', `fastfirst-${TAG}.json`), JSON.stringify(out));
  console.log(JSON.stringify(out));
  await pg.close();
});

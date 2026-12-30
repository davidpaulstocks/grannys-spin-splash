/**
 * First-minute timeline: a fresh first-ever player on a phone (414x896, touch), scripted finger.
 *   node tools/firstmin/timeline.mjs --tag before --port 5811 --secs 60 [--url-extra "&firstmin=0"] [--shots 1]
 * Logs from page load: when the scene is playable, first throw, first hit, wave changes, wave-2 first playable, mode/phase changes.
 * The finger: taps at the nearest target (25 css px below, noise), one every 0.9 s, like a first-ever player (first three shots are taps).
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, sleep, root } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const TAG = flag('tag', 'run'), PORT = Number(flag('port', 5811)), SECS = Number(flag('secs', 60)), SEED = Number(flag('seed', 3));
const SHOTS = flag('shots', '0') === '1'; const DELAY = Number(flag('delay', 0)), NOISE = Number(flag('noise', 4)), OFFS = Number(flag('below', 25));
const p = { w: 414, h: 896, scale: 2, touch: true };
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1${flag('url-extra', '')}`;
let s32 = SEED; const rnd = () => { s32 = (s32 * 1664525 + 1013904223) >>> 0; return s32 / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('firstmin-' + TAG, PORT, async (b) => {
  const t0 = Date.now();
  const pg = await openPage(b, p, url);
  const tLoad = Date.now() - t0;
  const ev = pg.ev;
  await ev(`(() => { const s = window.__carnivalScene, host = s._fire && s._fire.host; window.__fm = { hits: [], waves: [], t0: performance.now() };
    if (host) { const o = host.onHit.bind(host); host.onHit = (t, ...r) => { window.__fm.hits.push(Math.round(performance.now())); return o(t, ...r); }; }
    window.__sc = (x, y) => { const r = s.game.canvas.getBoundingClientRect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
    window.__tg = () => host.hittables().filter(h => h.kind === 'target' && h.ref && h.r >= 22).map(h => ({ id: h.id, x: h.x, y: h.y, r: h.r }));
    return true; })()`);
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1, radiusX: 18, radiusY: 18, force: 0.5 })) });
  const log = []; let last = '', firstThrow = null, throws = 0, nextTap = 0;
  const tStart = await ev('performance.now()');
  const note = (k, v) => log.push({ t: +(((await_now()) - tStart) / 1000).toFixed(2), k, v });
  let nowCache = tStart; const await_now = () => nowCache;
  const end = Date.now() + SECS * 1000; let shotN = 0, lastShot = 0;
  while (Date.now() < end) {
    const st = await ev('(()=>{const s=window.__carnivalScene.debug().state();const d=window.__carnivalScene._director;return {...s,now:performance.now(),hits:window.__fm.hits.length,fp:d&&d._flow&&d._flow.phase,intro:window.__carnivalScene._opening&&window.__carnivalScene._opening.state&&window.__carnivalScene._opening.state()}})()');
    nowCache = st.now;
    const sig = [st.mode, st.phase, st.fp, st.wave, st.round, st.locks, !!st.boss].join('|');
    if (sig !== last) { note('state', sig + ' gold=' + st.gold + ' targets=' + st.targets); last = sig; }
    if (st.hits === 1 && !log.find((l) => l.k === 'firsthit')) note('firsthit', 'runMs=' + st.runMs);
    if (st.shots > throws) { if (!firstThrow) { firstThrow = st.now; note('firstthrow', 'shots=' + st.shots); } throws = st.shots; }
    if (SHOTS && Date.now() - lastShot > 1500 && shotN < 40) { await pg.shot(join(root, 'reports', `firstmin-${TAG}-${String(shotN++).padStart(2, '0')}.jpg`)); lastShot = Date.now(); }
    if (st.mode === 'play' && st.phase === 'waves' && !st.boss && Date.now() > nextTap && (st.now - tStart) / 1000 >= DELAY) {
      const list = await ev('window.__tg()');
      if (list.length) {
        const m = await ev('window.__carnivalScene._fire.host.muzzle()');
        list.sort((a, c) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(c.x - m.x, c.y - m.y));
        const tg = list[0]; const q = await ev(`window.__sc(${tg.x},${tg.y})`);
        const pt = { x: q.x + gauss() * NOISE, y: q.y + OFFS + gauss() * NOISE };
        await touch('touchStart', [pt]); await sleep(60); await touch('touchEnd', []);
        nextTap = Date.now() + 900;
      }
    }
    await sleep(80);
  }
  const res = { tag: TAG, sceneReadyPageS: +(tStart / 1000).toFixed(2), tLoadMs: tLoad, firstThrowAtPageS: firstThrow ? +((firstThrow) / 1000).toFixed(2) : null, log, errors: pg.errors };
  writeFileSync(join(root, 'reports', `firstmin-${TAG}.json`), JSON.stringify(res, null, 1));
  console.log(JSON.stringify({ sceneReadyPageS: +(tStart / 1000).toFixed(2), tLoadMs: tLoad, firstThrowPageS: res.firstThrowAtPageS }), '\n' + log.map((l) => `${l.t}s ${l.k} ${l.v}`).join('\n'), '\nerrors', pg.errors.length);
  await pg.close();
});

/**
 * WP3 tapfirst: what a phone sees and does in the first seconds.
 *   node tools/tapfirst/first.mjs --mode tap|watch --arm on|off [--tag x] [--port 5811] [--secs 30] [--seed 3]
 * tap: a tapper taps the nearest creature as soon as one is in play (contact 25 css px below it, noise 4 px) every 1.2 s; logs seconds
 *      from the first playable frame to the first throw and the first own hit.
 * watch: no input; frames of the hint hand every 0.6 s up to 3 s and then around 20 to 26 s (the pull's one showing), saved to reports/.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const MODE = flag('mode', 'tap'), ARM = flag('arm', 'on'), TAG = flag('tag', MODE + '-' + ARM), PORT = Number(flag('port', 5811)), SECS = Number(flag('secs', 30));
let s32 = Number(flag('seed', 3)); const rnd = () => { s32 = (s32 * 1664525 + 1013904223) >>> 0; return s32 / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off&arm=tapfirst:${ARM}`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('tapfirst-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, { ...PROFILES.phone, w: 414, h: 896 }, url);
  const ev = pg.ev;
  await ev(`(() => { const s = window.__carnivalScene, host = s._fire.host; window.__fm = { hits: 0 };
    const o = host.onHit.bind(host); host.onHit = (t, ...r) => { window.__fm.hits++; return o(t, ...r); };
    window.__sc = (x, y) => { const r = s.game.canvas.getBoundingClientRect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
    window.__tg = () => host.hittables().filter(h => h.kind === 'target' && h.ref && h.r >= 22).map(h => ({ id: h.id, x: h.x, y: h.y, r: h.r }));
    return true; })()`);
  const touch = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1, radiusX: 18, radiusY: 18, force: 0.5 })) });
  let t0 = null; const marks = {}; let throws = 0, next = 0, shot = 0, tapsN = 0;
  const end = Date.now() + SECS * 1000;
  while (Date.now() < end) {
    const st = await ev('(()=>{const s=window.__carnivalScene;const d=s.debug().state();return {mode:d.mode,shots:d.shots,now:performance.now(),hits:window.__fm.hits}})()');
    if (st.mode === 'play' && t0 === null) t0 = st.now;
    const t = t0 === null ? -1 : +((st.now - t0) / 1000).toFixed(2);
    if (t0 !== null) {
      if (st.shots > throws) { marks.firstThrow ??= t; throws = st.shots; }
      if (st.hits >= 1) marks.firstHit ??= t;
      if (MODE === 'watch') {
        const due = shot < 5 ? 0.6 * (shot + 1) : Number(flag('late', 20)) + 1.2 * (shot - 5);
        if (shot < 11 && t >= due) await pg.shot(join(root, 'reports', `wp3-${TAG}-${String(shot++).padStart(2, '0')}-${t}s.jpg`));
      } else if (Date.now() > next) {
        const list = await ev('window.__tg()');
        if (list.length) {
          const m = await ev('window.__carnivalScene._fire.host.muzzle()');
          const near = [...list].sort((a, c) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(c.x - m.x, c.y - m.y))[0];
          const q = await ev(`window.__sc(${near.x},${near.y})`);
          const pt = { x: q.x + gauss() * 4, y: q.y + 25 + gauss() * 4 };
          await touch('touchStart', [pt]); await sleep(70); await touch('touchEnd', []); tapsN++; marks.firstTap ??= t;
          next = Date.now() + 1200;
        }
      }
    }
    await sleep(60);
  }
  const res = { tag: TAG, mode: MODE, arm: ARM, taps: tapsN, marks, errors: pg.errors.slice(0, 3) };
  writeFileSync(join(root, 'reports', `wp3-${TAG}.json`), JSON.stringify(res)); console.log(JSON.stringify(res));
  await pg.close();
});

/**
 * WP2 `quick`: how long the Garden takes a phone tapper and a slow player (docs/WP2_QUICK_2026-12-30.md).
 *   node tools/wp2/quick.mjs --tag x --port 5821 --arm quick|long [--period 1.0] [--miss 0.2] [--seed 3] [--secs 110] [--profile phone|desk] [--bossaim 1] [--shots 1]
 * A phone (414x896, touch) taps the nearest target every `period` s (noise 4 px, 25 px below it; one tap in `miss` goes wild);
 * the desk profile (1280x720, mouse) clicks on the creature. Logs seconds from the first playable frame: first throw, first hit,
 * each padlock, the boss on stage, the cage freed, and the longest stretch with no target to hit (waves only, and also all play).
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, sleep, root } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const TAG = flag('tag', 'run'),
  PORT = Number(flag('port', 5821)),
  SECS = Number(flag('secs', 110)),
  SEED = Number(flag('seed', 3));
const ARM = flag('arm', 'quick'),
  PERIOD = Number(flag('period', 1.0)) * 1000,
  MISS = Number(flag('miss', 0.2));
const BOSSAIM = flag('bossaim', '0') === '1';
const PROFILE = flag('profile', 'phone'),
  SHOTS = flag('shots', '0') === '1';
const p =
  PROFILE === 'phone'
    ? { w: 414, h: 896, scale: 2, touch: true }
    : { w: 1280, h: 720, scale: 1, touch: false };
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&arm=gardenlen:${ARM}&arm=jeop:off${flag('url-extra', '')}`;
let s32 = SEED;
const rnd = () => {
  s32 = (s32 * 1664525 + 1013904223) >>> 0;
  return s32 / 4294967296;
};
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('wp2-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, p, url);
  const ev = pg.ev;
  await ev(`(() => { const s = window.__carnivalScene, host = s._fire.host; window.__fm = { hits: 0 };
    const o = host.onHit.bind(host); host.onHit = (t, ...r) => { window.__fm.hits++; return o(t, ...r); };
    window.__sc = (x, y) => { const r = s.game.canvas.getBoundingClientRect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
    window.__tg = () => host.hittables().filter(h => h.ref && h.r >= 22).map(h => ({ id: h.id, kind: h.kind, x: h.x, y: h.y, r: h.r }));
    return true; })()`);
  const touch = (type, pts) =>
    pg.s('Input.dispatchTouchEvent', {
      type,
      touchPoints: pts.map((q, i) => ({
        x: q.x,
        y: q.y,
        id: i + 1,
        radiusX: 18,
        radiusY: 18,
        force: 0.5,
      })),
    });
  const mouse = async (x, y) => {
    await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await pg.s('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      clickCount: 1,
    });
    await sleep(50);
    await pg.s('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      clickCount: 1,
    });
  };
  const t0 = await ev('performance.now()');
  const T = (now) => +((now - t0) / 1000).toFixed(2);
  const ev1 = {};
  const mark = (k, t) => {
    if (ev1[k] === undefined) ev1[k] = t;
  };
  let nextTap = 0,
    throws = 0,
    emptyFrom = null,
    maxEmpty = 0,
    maxEmptyAt = 0,
    maxEmptyWaves = 0,
    emptyWavesFrom = null,
    tapsN = 0,
    shotN = 0,
    lastShot = 0,
    lastLocks = 0;
  const end = Date.now() + SECS * 1000;
  while (Date.now() < end) {
    const st = await ev(
      '(()=>{const s=window.__carnivalScene;const d=s.debug().state();return {...d,now:performance.now(),hits:window.__fm.hits,freed:!!(s._freed&&s._freed.active),play:s.debug().state().mode}})()',
    );
    const t = T(st.now);
    if (st.shots > throws) {
      mark('firstThrow', t);
      throws = st.shots;
    }
    if (st.hits >= 1) mark('firstHit', t);
    if (st.locks > lastLocks) {
      for (let k = lastLocks + 1; k <= st.locks; k++) mark('lock' + k, t);
      lastLocks = st.locks;
    }
    if (st.boss) mark('boss', t);
    if (st.freed) {
      mark('freed', t);
    }
    const nothing = st.mode === 'play' && st.targets === 0 && !st.boss && throws > 0;
    if (nothing) {
      if (emptyFrom === null) emptyFrom = t;
      maxEmpty = Math.max(maxEmpty, t - emptyFrom);
      if (t - emptyFrom >= maxEmpty) maxEmptyAt = emptyFrom;
    } else emptyFrom = null;
    const nw = nothing && st.phase === 'waves';
    if (nw) {
      if (emptyWavesFrom === null) emptyWavesFrom = t;
      maxEmptyWaves = Math.max(maxEmptyWaves, t - emptyWavesFrom);
    } else emptyWavesFrom = null;
    if (SHOTS && Date.now() - lastShot > 2500 && shotN < 30) {
      await pg.shot(join(root, 'reports', `wp2-${TAG}-${String(shotN++).padStart(2, '0')}.jpg`));
      lastShot = Date.now();
    }
    if (st.freed && t - (ev1.freed ?? t) > 2) break;
    if (st.mode === 'play' && Date.now() > nextTap) {
      const list = await ev('window.__tg()');
      if (list.length) {
        const m = await ev('window.__carnivalScene._fire.host.muzzle()');
        const near = [...list].sort(
          (a, c) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(c.x - m.x, c.y - m.y),
        )[0];
        const wild = rnd() < MISS;
        const q = await ev(
          `window.__sc(${wild ? near.x + 160 * (rnd() - 0.5) : near.x},${wild ? near.y - 120 * rnd() : near.y})`,
        );
        tapsN++;
        if (PROFILE === 'phone') {
          const pt = { x: q.x + gauss() * 4, y: q.y + 25 + gauss() * 4 };
          await touch('touchStart', [pt]);
          await sleep(60);
          await touch('touchEnd', []);
        } else await mouse(q.x + gauss() * 7, q.y + gauss() * 7);
        nextTap = Date.now() + PERIOD;
      }
    }
    await sleep(80);
  }
  const res = {
    tag: TAG,
    arm: ARM,
    profile: PROFILE,
    period: PERIOD / 1000,
    miss: MISS,
    seed: SEED,
    taps: tapsN,
    marks: ev1,
    maxEmptyAllS: +maxEmpty.toFixed(2),
    maxEmptyAt: maxEmptyAt,
    maxEmptyWavesS: +maxEmptyWaves.toFixed(2),
    errors: pg.errors,
  };
  writeFileSync(join(root, 'reports', `wp2-${TAG}.json`), JSON.stringify(res));
  console.log(JSON.stringify(res));
  await pg.close();
});

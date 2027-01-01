/**
 * Mouse harness: a scripted imperfect clicker plays the live Garden with real CDP mouse events (WP7).
 *   node tools/mousefix/clicker.mjs <w> <h> --tag before|after --port 5821 --trials 30 [--mode hit|wave] [--url-extra "&mousefix=0"]
 * hit mode: a click aimed at the creature where it stands (screen position at the click), 7 css px of gaussian noise, one click in five
 * wild (a random spot on the stage); a hit = that creature's own onHit within 1.7 s. wave mode: the same clicker once every 0.7 s at a random live
 * creature until wave 1 is done; reports the run time at which the wave counter moves on.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const a = process.argv.slice(2); const flag = (n, d) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : d; };
const [W, H] = [Number(a[0]), Number(a[1])]; const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5821));
const TRIALS = Number(flag('trials', 30)); const MODE = flag('mode', 'hit'); const SEED = Number(flag('seed', 7));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=${flag('place', 'garden')}&aimopt=c&arm=jeop:off${flag('url-extra', '')}`;
let s32 = SEED; const rnd = () => { s32 = (s32 * 1664525 + 1013904223) >>> 0; return s32 / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
const NOISE = 7, WILD = 0.2; const HOVER = Number(flag('hover', 350)); // ms the cursor rests on the creature before the click (the launcher turns to meet it; 0 = a flick)
const SETUP = `(() => {
  const s = window.__carnivalScene, host = s._fire.host; const rect = () => s.game.canvas.getBoundingClientRect();
  window.addEventListener('pointerdown', () => { window.__t.down = performance.now(); }, { capture: true }); window.__t = { hits: [], throws: 0, lands: [], launches: [] };
  const o = host.onHit.bind(host); host.onHit = (t, ...r) => { window.__t.hits.push({ id: t.id, at: performance.now() }); return o(t, ...r); };
  const d = window.__depthFireLive(); const ol = d.onLand; d.onLand = (b, f, u) => { window.__t.lands.push({ at: performance.now(), x: b.x, y: b.y, chase: f.chase ? f.chase.id : undefined, hits: [...b.hits], ts: window.__targets() }); ol && ol(b, f, u); }; const lq = d.launch.bind(d); d.launch = (b, l, shots, things) => { lq(b, l, shots, things); window.__t.launches.push({ at: performance.now(), x: Math.round(b.x), y: Math.round(b.y), ang: +b.angle.toFixed(3), left: Math.round(b.left), exact: !!b.exact, ts: window.__targets().map(z => [z.id, Math.round(z.x), Math.round(z.y)]) }); }; const ot = d.onThrow; d.onThrow = (f) => { window.__t.throws++; ot && ot(f); };
  window.__sc = (x, y) => { const r = rect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
  window.__targets = () => host.hittables().filter(h => h.kind === 'target' && h.ref && h.r >= 22).map(h => ({ id: h.id, x: h.x, y: h.y, r: h.r }));
  return true; })()`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser('mousefix-' + MODE + '-' + W, PORT, async (b) => {
  const rows = []; const errors = []; const t0 = Date.now(); let info = null;
  const sessions = MODE === 'wave' ? Math.max(1, Math.round(TRIALS / 3)) : Math.ceil(TRIALS / 10);
  for (let sess = 0; sess < sessions; sess++) {
    const pg = await openPage(b, { w: W, h: H, scale: 1, touch: false }, url);
    try {
      await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
      await sleep(2000); await pg.ev(SETUP);
      info = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');const s=window.__carnivalScene;const d=window.__depthFireLive();return {top:view.top,bottom:view.bottom,left:view.left,right:view.right,m:s._fire.host.muzzle(),span:{...d.place.span},k:window.__sc(100,0).x-window.__sc(0,0).x}})()`);
      const mouse = async (type, p, extra = {}) => pg.s('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...extra });
      const clickAt = async (p) => { if (HOVER > 0) { await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await sleep(HOVER); if (p.re) { const q = await p.re(); p = { x: q.x + gauss() * NOISE, y: q.y + gauss() * NOISE, re: p.re }; } } await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await sleep(40); await mouse('mousePressed', p); await sleep(50); await mouse('mouseReleased', p); };
      const aim = async (tg, again = false) => { // where the clicker aims: the creature's centre now (or a wild spot)
        if (!again && rnd() < WILD) { const sp = info.span; return { wild: true, ...(await pg.ev(`window.__sc(${info.left + 80 + rnd() * (info.right - info.left - 160)},${sp.backY + 10 + rnd() * (sp.nearY - sp.backY)})`)) }; }
        const cur = (await pg.ev('window.__targets()')).find(q => q.id === tg.id) || tg;
        const c = await pg.ev(`window.__sc(${cur.x},${cur.y})`); return { wild: false, ...c };
      };
      // three forgiving first throws spent on nothing
      for (let k = 0; k < 3; k++) { const q = await pg.ev(`window.__sc(${info.m.x},${info.m.y - 200})`); await clickAt(q); await sleep(700); }
      const wave0 = await pg.ev('window.__carnivalScene.debug().state().wave');
      const tStart = await pg.ev('window.__carnivalScene.debug().state().runMs');
      if (MODE === 'wave') {
        let cleared = null; const tw = Date.now();
        while (Date.now() - tw < 70000) {
          const st = await pg.ev('window.__carnivalScene.debug().state()');
          if (st.wave !== wave0 || st.phase !== 'waves' || st.boss) { cleared = (st.runMs - tStart) / 1000; break; }
          const list = await pg.ev('window.__targets()');
          if (list.length) { const tg = list[Math.floor(rnd() * list.length)]; const q = await aim(tg); await clickAt({ x: q.x + gauss() * NOISE, y: q.y + gauss() * NOISE, re: q.wild ? null : () => aim(tg, true) }); }
          await sleep(650);
        }
        rows.push({ mode: 'wave', clearedAfterS: cleared, wave0 }); continue;
      }
      for (let i = 0; i < 10; i++) {
        const st0 = await pg.ev('window.__carnivalScene.debug().state()');
        if (st0.boss || st0.phase !== 'waves') { rows.push({ skipped: true }); continue; }
        let tg = null; const tw = Date.now();
        while (!tg && Date.now() - tw < 20000) {
          const list = (await pg.ev('window.__targets()')).filter(t => t.x > info.left + 40 && t.x < info.right - 40 && t.y > info.span.backY + 6);
          if (list.length) tg = list[Math.floor(rnd() * list.length)]; else await sleep(250);
        }
        if (!tg) { rows.push({ skipped: true }); continue; }
        const tm = await pg.ev('performance.now()');
        const cur0 = (await pg.ev('window.__targets()')).find(z => z.id === tg.id) || tg; const q = await aim(tg); const noisy = { x: q.x + gauss() * NOISE, y: q.y + gauss() * NOISE, re: q.wild ? null : () => aim(tg, true) };
        await clickAt(noisy);
        await sleep(1700);
        const t = await pg.ev('window.__t');
        const gone = !(await pg.ev('window.__targets()')).some(z => z.id === tg.id);
        const land = t.lands.find(l => l.at > tm); const lau = t.launches.find(l => l.at > tm); const own = land && land.ts.find(z => z.id === tg.id); const own1 = t.hits.find(h => h.at > tm && h.id === tg.id); rows.push({ hitMs: own1 ? Math.round(own1.at - t.down) : null, clickWorld: [Math.round(cur0.x), Math.round(cur0.y)], launchDelayMs: lau ? Math.round(lau.at - tm) : null, launch: lau && { x: lau.x, y: lau.y, ang: lau.ang, left: lau.left, exact: lau.exact, tgAt: (lau.ts.find(z => z[0] === tg.id) || []).slice(1) }, landAt: land && [Math.round(land.x), Math.round(land.y)], wild: q.wild, r: tg.r, id: tg.id, landed: !!land, chase: land && land.chase, landHits: land && land.hits, landOff: land && own ? Math.round(Math.hypot(land.x - own.x, land.y - own.y) - own.r) : null, aimOff: Math.round(Math.hypot(noisy.x - q.x, noisy.y - q.y)), hit: t.hits.some(h => h.at > tm && h.id === tg.id), anyHit: t.hits.some(h => h.at > tm), gone });
        await sleep(300);
      }
    } finally { errors.push(...pg.errors); await pg.close(); }
  }
  if (MODE === 'wave') {
    const v = rows.map(r => r.clearedAfterS); console.log(W + 'x' + H, TAG, 'wave 1 cleared after (s):', JSON.stringify(v));
  } else {
    const ms = rows.filter(r => r.hit && !r.wild && r.hitMs > 0).map(r => r.hitMs).sort((p, q) => p - q); const ok = rows.filter(r => !r.skipped); const hit = ok.filter(r => r.hit).length; const aimed = ok.filter(r => !r.wild); const ah = aimed.filter(r => r.hit).length;
    console.log(W + 'x' + H, TAG, 'elapsed', Math.round((Date.now() - t0) / 1000), 's', `hit ${hit}/${ok.length} (${Math.round(100 * hit / Math.max(1, ok.length))}%)`, `of aimed-at-creature clicks ${ah}/${aimed.length} (${Math.round(100 * ah / Math.max(1, aimed.length))}%)`, 'click to hit ms, median', ms[ms.length >> 1], 'p90', ms[Math.floor(ms.length * 0.9)]);
  }
  writeFileSync(join(root, 'reports', `deskclick-${MODE}-${TAG}-${W}x${H}.json`), JSON.stringify({ info, rows, errors }, null, 1));
  console.log('errors', errors.slice(0, 3));
});

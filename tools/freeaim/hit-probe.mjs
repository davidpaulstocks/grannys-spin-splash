/**
 * Hit probe: clicks at fractions (0, .5, .8, 1.0 of the DRAWN half size) of live Garden creatures and reports, per fraction, how
 * many clicks produced a hit on that creature. node tools/freeaim/hit-probe.mjs [desk|phone] --tag before|after [--url-extra ...]
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from './cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'desk';
const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5393)); const SECONDS = Number(flag('seconds', 60));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${flag('url-extra', '')}`;
await withBrowser('freeaim-hit', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  await pg.ev(`(() => { const s = window.__carnivalScene; const h = s._fire.host; window.__hp = { hits: [], cur: null };
    const o = h.onHit.bind(h); h.onHit = (t, ...r) => { window.__hp.hits.push(t.id); return o(t, ...r); }; return 1; })()`);
  const FR = [0, 0.5, 0.8, 1.0]; const rows = {}; const t0 = Date.now();
  while (Date.now() - t0 < SECONDS * 1000) {
    const pick = await pg.ev(`(() => { const s = window.__carnivalScene; const hs = s._fire.host.hittables().filter(h => h.kind === 'target' && h.ref); if (!hs.length) return null; const h = hs[Math.floor(Math.random()*hs.length)]; const size = h.ref.size || h.r*2; const r = s.game.canvas.getBoundingClientRect(); const cam = s.cameras.main; const toPx = (x, y) => { const p = cam.matrix.transformPoint(x, y, {x:0,y:0}); return { x: r.left + p.x / s.scale.width * r.width, y: r.top + p.y / s.scale.height * r.height }; }; const seenx = h.x, seeny = h.y; window.__hp.hits.length = 0; window.__hp.cur = h.id; return { id: h.id, key: h.ref.def && h.ref.def.id || 'x', half: size/2, x: h.x, y: h.y, to: [0,1,2,3].map(k => ({ ang: k*Math.PI/2 })) , c: toPx(h.x, h.y), px1: toPx(h.x + 100, h.y), s: size }; })()`);
    if (!pick) { await sleep(300); continue; }
    const kx = (pick.px1.x - pick.c.x) / 100; // screen px per logic px
    const fr = FR[Math.floor(Math.random() * FR.length)]; const ang = Math.random() * Math.PI * 2;
    const cx = pick.c.x + Math.cos(ang) * fr * pick.half * kx; const cy = pick.c.y + Math.sin(ang) * fr * pick.half * kx;
    for (const t of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type: t, x: cx, y: cy, button: t === 'mouseMoved' ? 'none' : 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
    await sleep(1100);
    const hit = await pg.ev(`window.__hp.hits.includes(${pick.id})`);
    const k = `${pick.key}`; rows[k] ??= {}; rows[k][fr] ??= [0, 0]; rows[k][fr][1]++; if (hit) rows[k][fr][0]++;
  }
  const tot = {}; for (const k in rows) for (const f in rows[k]) { tot[f] ??= [0, 0]; tot[f][0] += rows[k][f][0]; tot[f][1] += rows[k][f][1]; }
  console.log(`${prof} ${TAG} hit rate by fraction of drawn half size:`, Object.entries(tot).map(([f, [a, n]]) => `${f}: ${a}/${n}`).join('  '));
  writeFileSync(join(root, 'reports', `freeaim-hits-${TAG}-${prof}.json`), JSON.stringify({ rows, tot }));
  await pg.close();
});

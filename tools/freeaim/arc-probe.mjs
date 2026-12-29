/**
 * Arc probe: clicks at live creatures in the Garden and records each bomb's drawn lift every frame, then counts how often a
 * bomb's lift reverses (clean throw: up once, down once => 1 turn). node tools/freeaim/arc-probe.mjs [desk|phone] --tag before|after
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from './cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'desk';
const TAG = flag('tag', 'run'); const SECONDS = Number(flag('seconds', 40)); const PORT = Number(flag('port', 5392));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${flag('url-extra', '')}`;

await withBrowser('freeaim-arc', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  await pg.ev(`(async () => {
    const d = window.__depthFireLive();
    window.__arc = { series: new Map(), t0: performance.now() };
    const ol = d.lift.bind(d);
    const ids = new WeakMap(); let n = 0;
    d.lift = (bolt, ...r) => { const v = ol(bolt, ...r); const f = d.flights.get(bolt); if (!f) return v; let id = ids.get(f); if (!id) { id = ++n; ids.set(f, id); } let s = window.__arc.series.get(id); if (!s) { s = []; window.__arc.series.set(id, s); } s.push([Math.round(performance.now() - window.__arc.t0), v === null || v === undefined ? null : Math.round(v * 10) / 10, Math.round(bolt.x), Math.round(bolt.y)]); return v; };
    return typeof d.lift; })()`);
  const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < SECONDS * 1000) {
    const at = await pg.ev(`(() => { const s = window.__carnivalScene; const hs = s._fire.host.hittables().filter(h => h.kind === 'target'); if (!hs.length) return null; const h = hs[Math.floor(Math.random() * hs.length)]; const r = s.game.canvas.getBoundingClientRect(); const p = s.cameras.main.matrix.transformPoint(h.x, h.y, { x: 0, y: 0 }); return { x: r.left + p.x / s.scale.width * r.width, y: r.top + p.y / s.scale.height * r.height }; })()`);
    if (at) { for (const t of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type: t, x: at.x, y: at.y, button: t === 'mouseMoved' ? 'none' : 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 }); n++; }
    await sleep(650);
  }
  await sleep(1500);
  const series = JSON.parse(await pg.ev(`JSON.stringify([...window.__arc.series.values()])`));
  // A bolt object is pooled: one series holds many throws. A new throw starts after a 250 ms silence.
  const throws = [];
  for (const ser of series) { let cur = []; let last = -1e9; for (const q of ser) { if (false && q[0] - last > 250 && cur.length) { throws.push(cur); cur = []; } cur.push(q); last = q[0]; } if (cur.length) throws.push(cur); }
  const rep = throws.map((th) => {
    const l = th.map((q) => q[1]).filter((v) => v !== null);
    let turns = 0, dir = 0;
    for (let i = 1; i < l.length; i++) { const d = l[i] - l[i - 1]; if (Math.abs(d) < 0.6) continue; const nd = d > 0 ? 1 : -1; if (dir !== 0 && nd !== dir) turns++; dir = nd; }
    return { frames: l.length, peak: Math.max(0, ...l), turns, lift: l };
  }).filter((r) => r.frames > 4);
  console.log(`${prof} ${TAG}: ${n} clicks, ${rep.length} throws drawn, ${rep.filter((r) => r.turns > 1).length} with more than one reversal`);
  console.log('turns', rep.map((r) => r.turns).join(','));
  writeFileSync(join(root, 'reports', `freeaim-arc-${TAG}-${prof}.json`), JSON.stringify(rep));
  await pg.close();
});

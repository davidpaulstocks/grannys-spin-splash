/**
 * Fights the Garden's scarecrow with real clicks or taps until he falls and counts what landed (docs: `src/scenes/carnival/scarebig/`).
 *   node tools/scarebig/fight.mjs [desk|phone] --tag before --extra "&scarebig=0" [--every 700] [--acc 1] [--shots 2] [--port 5911]
 * --every ms between throws, --acc the share aimed at his weak point (the rest go wide), --shots frames of this many of the first hits
 * (reports/scarebig-<tag>-<profile>-*.jpg). Prints landed hits, how many hurt him, and the time from the first to the last.
 */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'desk';
const PORT = Number(flag('port', 5911)); const EVERY = Number(flag('every', 700)); const ACC = Number(flag('acc', 1)); const SHOTS = Number(flag('shots', 0)); const TAG = flag('tag', 'run');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${flag('extra', '')}`;
await withBrowser('scarebig-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
  await sleep(2500);
  await pg.ev('window.__carnivalScene.debug().startBoss()');
  await waitFor(() => pg.ev('!!window.__carnivalScene._boss && window.__carnivalScene._boss.state === "fight"'), 30000, 'the fight');
  await pg.ev(`(() => { const s = window.__carnivalScene, b = s._boss; window.__f = { hits: [], fps: 0 };
    const o = b.hit.bind(b); b.hit = (...a) => { const was = b.hp, up = b.dmg.pace.stand.up, r = o(...a); window.__f.hits.push({ t: Math.round(performance.now()), took: +((was - b.hp) / b.maxHp).toFixed(3), hp: +(b.hp / b.maxHp).toFixed(3), stand: up, weak: r, state: b.state }); return r; };
    s.events.on('update', () => window.__f.fps++); })()`);
  let seen = 0; let shot = 0; const t0 = Date.now(); let next = 0;
  while (Date.now() - t0 < 90000) {
    const st = await pg.ev(`(() => { const s = window.__carnivalScene, b = s._boss; if (!b || b.beaten) return { over: true }; const w = b.weakNow(), r = s.game.canvas.getBoundingClientRect(), v = s.cameras.main.worldView; return { mode: s.debug().state().mode, n: window.__f.hits.length, x: r.left + (w.x - v.x) / v.width * r.width, y: r.top + (w.y - v.y) / v.height * r.height }; })()`);
    if (st.over) break;
    if (st.n > seen) {
      seen = st.n;
      if (shot < SHOTS) { shot++; for (let i = 0; i < 7; i++) await pg.shot(join(root, 'reports', `scarebig-${TAG}-${prof}-${shot}-${i}.jpg`)); }
    }
    if (Date.now() >= next && st.mode === 'play') {
      next = Date.now() + EVERY;
      const x = st.x + (Math.random() < ACC ? 0 : PROFILES[prof].w * 0.35); const y = st.y;
      if (PROFILES[prof].touch) { await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
    }
    await sleep(15);
  }
  if (SHOTS) for (let i = 0; i < 4; i++) await pg.shot(join(root, 'reports', `scarebig-${TAG}-${prof}-last-${i}.jpg`));
  const f = await pg.ev('window.__f'); const h = f.hits;
  const span = h.length ? (h[h.length - 1].t - h[0].t) / 1000 : 0;
  console.log(`${prof} ${TAG} every=${EVERY} acc=${ACC}: landed ${h.length}, hurt him ${h.filter((x) => x.took > 0).length}, on a stand ${h.filter((x) => x.stand).length}, first to last ${span.toFixed(1)} s, beaten ${h.some((x) => x.state === 'defeat')}`);
  console.log('  health after each:', h.map((x) => (x.stand ? 'S' : '') + x.hp).join(' '), pg.errors.length ? pg.errors : '');
  await pg.close();
});

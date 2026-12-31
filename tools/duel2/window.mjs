/**
 * The duel's open window in the Garden, hand-stepped in headless Chrome with real taps or clicks (package D2, `src/scenes/carnival/duel/`).
 *   node tools/duel2/window.mjs [phone|desk] [out-dir] [url-extra] [--none: nothing is ever returned]
 * Until the return (package D1) is built it puts a stand-in for it in the seam: it answers each gold throw 0.7 s before the blow
 * (or reports it landed), draws nothing and costs no heart. Writes NN-<what>.jpg at the moments that matter and prints every hit.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, root, sleep, waitFor } from '../freeaim/cdp.mjs';

const A = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [prof = 'phone', dir = join(root, 'reports', 'duel2'), extra = ''] = A;
const NONE = process.argv.includes('--none');
const PORT = Number(process.env.PORT ?? 5931);
const P = PROFILES[prof];
mkdirSync(dir, { recursive: true });

const INPAGE = `(() => { const S = () => window.__carnivalScene; let clock = 0, taken = false; const real = performance.now.bind(performance);
  window.__d2 = { log: [], t: 0,
    step(n) { const loop = S().game.loop;
      if (!taken) { loop.sleep(); clock = loop.time + 100; const d0 = Date.now() - clock, p0 = real() - clock; Date.now = () => Math.round(d0 + clock); performance.now = () => p0 + clock; taken = true; }
      for (let i = 0; i < n; i++) { clock += 16.6667; this.t += 16.6667; loop.step(clock); } return true; },
    at() { const s = S(), b = s._boss; if (!b) return null; const w = b.weakNow(), r = s.game.canvas.getBoundingClientRect(), v = s.cameras.main.worldView;
      return { state: b.state, beaten: b.beaten, hp: +(b.hp / b.maxHp).toFixed(3), mode: s.debug().state().mode, x: r.left + (w.x - v.x) / v.width * r.width, y: r.top + (w.y - v.y) / v.height * r.height }; } }; return true; })()`;
const SEAM = `(async () => { await import('/src/scenes/carnival/duel/duelParts.ts'); const m = await import('/src/scenes/carnival/duel/duelSeam.ts'); window.__seam = m; const d = window.__d2;
  if (m.duelSeam.returns) return 'the real return is built';
  m.duelSeam.returns = (host, f) => ({ on: (e) => { d.log.push({ t: Math.round(d.t), hp: +(host.boss.hp / host.boss.maxHp).toFixed(3), ...e }); },
    update: () => { const q = f.state; if (q.beat !== 'flight') return; if (!${NONE} && f.goldLeftMs < 700) f.answer(); else if (q.ms >= q.lenMs) f.landed(); } });
  return 'stand-in'; })()`;

await withBrowser('duel2', PORT, async (b) => {
  const pg = await openPage(b, P, `http://localhost:${PORT}/?verb=carnival&place=garden${extra}`);
  await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
  await pg.ev(INPAGE); console.log('seam:', await pg.ev(SEAM)); await sleep(5000);
  await pg.ev('__d2.step(30); window.__carnivalScene.debug().startBoss(); true');
  for (let i = 0; i < 260; i++) { await pg.ev('__d2.step(6)'); await sleep(15); if ((await pg.ev('__d2.at()'))?.state === 'fight') break; }
  console.log('duel:', await pg.ev('JSON.stringify([!!window.__seam.activeDuel(), window.__seam.duelBuilt(), Object.keys(window.__seam.duelSeam).filter((k) => window.__seam.duelSeam[k]), performance.getEntriesByType("resource").map((r) => r.name).filter((x) => x.includes("duel/duel"))])'));
  const tap = async ({ x, y }) => {
    if (P.touch) { await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await pg.ev('__d2.step(2)'); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  let n = 0; const wants = new Map(); let seen = 0; let since = 0; const count = {};
  const shot = async (what) => pg.shot(join(dir, `${prof}-${String(n++).padStart(2, '0')}-${what}.jpg`));
  const t0 = await pg.ev('__d2.t');
  for (let i = 0; i < 9000; i++) {
    const at = await pg.ev('(__d2.step(1), { ...__d2.at(), log: __d2.log.slice(' + seen + ') })');
    for (const e of at.log) {
      seen++;
      const key = e.type === 'hit' ? (e.open ? 'open-hit' : 'shut-hit') : e.type;
      count[key] = (count[key] ?? 0) + 1;
      if (e.type === 'hit') console.log(String(e.t - t0).padStart(6), e.open ? 'OPEN' : 'shut', e.weak ? 'weak' : 'body', (e.damage).toFixed(3), 'from', e.hp);
      else console.log(String(e.t - t0).padStart(6), e.type, e.why ?? '', e.spent ?? '', e.ms ?? '');
      // The second window is looked at before it is used.
      if (key === 'open' && count.open === 2) since = i + 40;
      const after = { 'shut-hit': [1, 5], 'open-hit': [1, 5, 12], open: [2, 14, 40, 64], recover: [14, 20], windup: [20] }[key];
      if (after && count[key] <= (key === 'open-hit' ? 3 : 2)) for (const a of after) wants.set(i + a, `${key}${count[key]}-${a}`);
    }
    if (wants.has(i)) await shot(wants.get(i));
    if (at.beaten) { console.log('beaten at', Math.round((await pg.ev('__d2.t')) - t0), 'ms', JSON.stringify(count)); await pg.ev('__d2.step(8)'); await shot('beaten'); break; }
    if (i - since >= 34 && at.mode === 'play') { since = i; await tap(at); }
  }
  console.log('errors', pg.errors.length, pg.errors.slice(0, 3));
  writeFileSync(join(dir, prof + '.json'), JSON.stringify(await pg.ev('__d2.log')));
  await pg.close();
});
process.exit(0);

/**
 * The first minute of a first-ever player, timed (fresh save, a scripted tapper, real time, takes .claude/chrome.lock):
 *   node tools/express/run.mjs <phone|small|desk> [--port N] [--tag T] [--secs N] [--gap 1500] [--first 0.8 (s of the first press)] [--miss 0.5] [--q "&express=0"] [--shots DIR] [--seed N]
 * One press every `gap` ms on the nearest creature (or the villain), a share `miss` of them well wide; BUY and the wheel are
 * pressed soon after they light. Prints seconds from the first playable frame to each mark of docs/LAST_CHANCE_PLAN_2027-01-01.md.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep } from '../freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const who = argv[0] ?? 'phone', PORT = Number(flag('port', 6131)), SECS = Number(flag('secs', 200));
const FIRST = Number(flag("first", 0.8)) * 1000;
const GAP = Number(flag('gap', 1500)), MISS = Number(flag('miss', 0.5)), dir = flag('shots', '');
const p = who === 'small' ? { w: 360, h: 640, scale: 2, touch: true } : PROFILES[who];
let s32 = Number(flag('seed', 3)); const rnd = () => { s32 = (s32 * 1664525 + 1013904223) >>> 0; return s32 / 4294967296; };
if (dir) mkdirSync(dir, { recursive: true });

const WATCH = `(async () => {
  const cover = await import('/src/scenes/carnival/wheel/wheelCover.ts');
  const jeo = await import('/src/scenes/carnival/jeopardy/jeopardyRuntime.ts');
  const t0 = performance.now(), m = (window.__m = {});
  const mark = (k, on) => { if (on && m[k] === undefined) m[k] = +((performance.now() - t0) / 1000).toFixed(1); };
  const step = () => {
    requestAnimationFrame(step);
    const c = window.__carnivalScene, st = c?.state; if (!st) return;
    const b = c._boss, garden = c._placeId === 'garden';
    if (garden) {
      mark('firstThrow', c._fire?.shots > 0); mark('firstCoins', st.gold > 0);
      mark('calm', c._director?.phase === 'calm'); mark('bossDrops', !!b); mark('bossLands', b && b.state !== 'intro');
      mark('firstBossHit', b && b.state === 'fight' && b.hp < b.maxHp); mark('falls', b && b.state !== 'intro' && b.state !== 'fight');
    }
    const l = window.__bigWinDebug?.log?.() ?? []; if (l.length) { mark('bigWin', true); window.__wl = l.map((x) => x.what + ' ' + x.clock); }
    const e = c._freed?._p?.card?.earned; window.__earned = e ? (e.revealing ? 'reveal' : e.run?.beat) : null;
    mark('wheelUp', e?.run?.beat === 'ready');
    mark('world2', !garden && st.mode === 'play' && !cover.wheelCovers());
    window.__hearts = jeo.activeJeopardy()?.health.hearts;
  };
  step();
})()`;
const LOOK = `(() => { const c = window.__carnivalScene, f = c._fire, b = c._boss, v = c.cameras.main.worldView, r = c.game.canvas.getBoundingClientRect();
  const sc = (q) => ({ x: r.left + ((q.x - v.x) / v.width) * r.width, y: r.top + ((q.y - v.y) / v.height) * r.height });
  let at = null;
  if (b && b.state === 'fight') at = sc(b.weakNow());
  else if (!b && f) { const mz = f.host.muzzle(); const t = f.host.hittables().filter((h) => h.kind === 'target' && h.ref && h.r >= 18).sort((a, d) => Math.hypot(a.x - mz.x, a.y - mz.y) - Math.hypot(d.x - mz.x, d.y - mz.y))[0]; if (t) at = sc(t); }
  const d = c._director?.stage ?? {};
  return { at, place: c._placeId, mode: c.state?.mode, wave: d.wave + ':' + d.phase, alive: c._field?.list?.length, locks: c._arc?.broken, gold: Math.round(c.state?.gold ?? 0), boss: b ? b.state + ' ' + Math.round((100 * b.hp) / b.maxHp) : null, hearts: window.__hearts,
    win: window.__bigWinDebug?.state?.()?.clock ?? null, earned: window.__earned, m: window.__m }; })()`;

await withBrowser('express', PORT, async (b) => {
  const pg = await openPage(b, p, `http://localhost:${PORT}/?verb=carnival${flag('q', '')}`);
  await pg.ev(WATCH);
  const press = async (x, y) => {
    if (p.touch) { await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  const t0 = Date.now(); let next = FIRST, bought = false, pulled = false, last = '', shot = 0, n = 0, o;
  while (Date.now() - t0 < SECS * 1000) {
    const t = Date.now() - t0;
    try { o = await pg.ev(LOOK); } catch { await sleep(100); continue; }
    const say = `${o.place} ${o.mode} w${o.wave} locks ${o.locks} boss ${o.boss} hearts ${o.hearts} ${o.win !== null ? 'win' : ''} ${o.earned ?? ''}`;
    if (say !== last) { console.log((t / 1000).toFixed(1), say, 'gold', o.gold, 'alive', o.alive); last = say; }
    if (dir && t >= shot) { shot += Number(flag('every', 1000)); await pg.shot(join(dir, `${String(n++).padStart(3, '0')}-${(t / 1000).toFixed(1)}.jpg`)); }
    if (o.m?.world2 !== undefined && t / 1000 > o.m.world2 + 3) break;
    if (!bought && o.win >= 2500) { bought = true; await press(p.touch ? p.w * 0.72 : p.w * 0.71, p.touch ? p.h * 0.5 : p.h * 0.62); }
    else if (!pulled && o.earned === 'ready') { pulled = true; await sleep(500); await press(p.w * 0.5, p.h * 0.72); }
    else if (t >= next && o.at && o.win === null) {
      next = t + GAP; const miss = rnd() < MISS;
      await press(Math.min(p.w - 8, Math.max(8, o.at.x + (miss ? (rnd() < 0.5 ? -1 : 1) * 130 : (rnd() - 0.5) * 10))), o.at.y + (rnd() - 0.5) * 10);
    }
    await sleep(50);
  }
  console.log('MARKS', flag('tag', who), JSON.stringify(o.m), 'win', JSON.stringify(await pg.ev('window.__wl ?? null')), 'errors', JSON.stringify(pg.errors));
});

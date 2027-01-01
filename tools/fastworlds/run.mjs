/**
 * The first worlds of a first-ever player, timed (fresh save, a scripted tapper, real time, takes .claude/chrome.lock):
 *   node tools/fastworlds/run.mjs <phone|desk> [--port N] [--worlds 3] [--secs N] [--gap 1500] [--miss 0.5] [--q "&fastworlds=0"] [--shots DIR --every 1000] [--seed N] [--idle 1 (never presses BUY or the wheel)]
 * One press every `gap` ms on the nearest creature (or the villain), a share `miss` of them well wide; BUY and the wheel are
 * pressed as soon as they light. Prints each world's marks (s from the first playable frame) and its longest unplayable stretch.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep } from '../freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const p = PROFILES[argv[0] ?? 'phone'], PORT = Number(flag('port', 6141)), SECS = Number(flag('secs', 330)), WORLDS = Number(flag('worlds', 3));
const GAP = Number(flag('gap', 1500)), MISS = Number(flag('miss', 0.5)), dir = flag('shots', ''), idle = flag('idle', '') === '1';
let s32 = Number(flag('seed', 3)); const rnd = () => { s32 = (s32 * 1664525 + 1013904223) >>> 0; return s32 / 4294967296; };
if (dir) mkdirSync(dir, { recursive: true });

// Every frame: which world, whether a throw could be made and could hit something, and the marks of the world's story.
const WATCH = `(async () => {
  const cover = await import('/src/scenes/carnival/wheel/wheelCover.ts');
  const jeo = await import('/src/scenes/carnival/jeopardy/jeopardyRuntime.ts');
  const shown = (await import('/src/r3d/diorama/dioramaFlag.ts')).stageShown;
  const t0 = performance.now(), ws = (window.__ws = []);
  let w = null, dead = null;
  const now = () => +((performance.now() - t0) / 1000).toFixed(2);
  const step = () => {
    requestAnimationFrame(step);
    const c = window.__carnivalScene, st = c?.state; if (!st) return;
    const mark = (k, on) => { if (on && w[k] === undefined) w[k] = now(); };
    if (!w || w.place !== c._placeId) { w = { place: c._placeId, scene: now(), gap: 0, gapAt: 0 }; ws.push(w); dead = null; }
    if (!c._built) return;
    const b = c._boss, live = (c._field?.list ?? []).filter((t) => !t.isBoss && t.state === 'live' && t.def.kind !== 'singer').length;
    const open = st.mode === 'play' && !cover.wheelCovers() && !shown.covered;
    mark('built', true); mark('open', open); mark('creature', open && live > 0);
    mark('firstThrow', open && c._fire?.shots > 0);
    mark('calm', c._director?.phase === 'calm'); mark('bossDrops', !!b); mark('bossLands', b && b.state !== 'intro');
    mark('falls', b && b.state !== 'intro' && b.state !== 'fight');
    if (w.falls === undefined) {
      const can = open && (live > 0 || (b && b.state === 'fight'));
      if (can) dead = null;
      else { dead ??= now(); const g = +(now() - dead).toFixed(2); if (g > w.gap) { w.gap = g; w.gapAt = dead; } }
    }
    const l = window.__bigWinDebug?.log?.() ?? []; window.__wl = l.map((x) => x.what + ' ' + x.clock).join(', ');
    if (w.falls !== undefined && l.length) w.win = window.__wl;
    const e = c._freed?._p?.card?.earned; window.__earned = e ? (e.revealing ? 'reveal' : e.run?.beat) : null;
    if (w.falls !== undefined) { mark('wheelUp', e?.run?.beat === 'ready'); w.gold = Math.round(st.gold); }
    w.hearts = jeo.activeJeopardy()?.health.hearts; w.loading = c.load?.isLoading?.() && w.falls !== undefined ? now() : w.loading;
  };
  step();
})()`;
const LOOK = `(() => { const c = window.__carnivalScene, f = c._fire, b = c._boss, v = c.cameras.main.worldView, r = c.game.canvas.getBoundingClientRect();
  const sc = (q) => ({ x: r.left + ((q.x - v.x) / v.width) * r.width, y: r.top + ((q.y - v.y) / v.height) * r.height });
  let at = null;
  if (b && b.state === 'fight') at = sc(b.weakNow());
  else if (!b && f && c.state.mode === 'play') { const mz = f.host.muzzle(); const t = f.host.hittables().filter((h) => h.kind === 'target' && h.ref && h.r >= 18).sort((a, d) => Math.hypot(a.x - mz.x, a.y - mz.y) - Math.hypot(d.x - mz.x, d.y - mz.y))[0]; if (t) at = sc(t); }
  const d = c._director?.stage ?? {}, ws = window.__ws ?? [], w = ws[ws.length - 1] ?? {};
  return { at, place: c._placeId, mode: c.state?.mode, wave: d.inRound + ':' + d.phase, locks: c._arc?.broken, gold: Math.round(c.state?.gold ?? 0), boss: b ? b.state + ' ' + Math.round((100 * b.hp) / b.maxHp) : null, hearts: w.hearts,
    win: window.__bigWinDebug?.state?.()?.clock ?? null, earned: window.__earned, n: ws.length, open: w.open }; })()`;

await withBrowser('fastworlds', PORT, async (b) => {
  const pg = await openPage(b, p, `http://localhost:${PORT}/?verb=carnival${flag('q', '')}`);
  await pg.ev(WATCH);
  const press = async (x, y) => {
    if (p.touch) { await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  const t0 = Date.now(); let next = 800, bought = 0, pulled = 0, last = '', shot = 0, n = 0, o;
  while (Date.now() - t0 < SECS * 1000) {
    const t = Date.now() - t0;
    try { o = await pg.ev(LOOK); } catch { await sleep(100); continue; }
    const say = `${o.place} ${o.mode} w${o.wave} locks ${o.locks} boss ${o.boss} hearts ${o.hearts} ${o.win !== null ? 'win' : ''} ${o.earned ?? ''}`;
    if (say !== last) { if (flag('talk', '1') === '1') console.log((t / 1000).toFixed(1), say, 'gold', o.gold); last = say; }
    if (dir && t >= shot) { shot += Number(flag('every', 1000)); await pg.shot(join(dir, `${String(n++).padStart(3, '0')}-${(t / 1000).toFixed(1)}.jpg`)); }
    if (o.n > WORLDS && o.open !== undefined && t / 1000 > o.open + 3) break;
    if (!idle && bought < o.n && o.win >= 1900) { bought = o.n; await press(p.touch ? p.w * 0.72 : p.w * 0.71, p.touch ? p.h * 0.5 : p.h * 0.62); }
    else if (!idle && pulled < o.n && o.earned === 'ready') { pulled = o.n; await sleep(300); await press(p.w * 0.5, p.h * 0.72); }
    else if (t >= next && o.at && o.win === null) {
      next = t + GAP; const miss = rnd() < MISS;
      await press(Math.min(p.w - 8, Math.max(8, o.at.x + (miss ? (rnd() < 0.5 ? -1 : 1) * 130 : (rnd() - 0.5) * 10))), o.at.y + (rnd() - 0.5) * 10);
    }
    await sleep(50);
  }
  const ws = await pg.ev('window.__ws'); let prev = null;
  for (const w of ws) { if (prev?.falls) w.blowToThrow = +(w.creature - prev.falls).toFixed(2); prev = w; console.log('WORLD', JSON.stringify(w)); }
  console.log('errors', JSON.stringify(pg.errors));
});

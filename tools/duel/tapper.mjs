#!/usr/bin/env node
/** A real-time player who only taps (or clicks) where the villain is, as a small child does: how long the fight lasts. node tools/duel/tapper.mjs [place] [phone|desk] [port] [ms between taps] [cpu]. */
import { withBrowser, sleep, waitFor } from '../freeaim/cdp.mjs';
import { openPage, PROFILES } from '../load/cdp.mjs';
const [place = 'garden', who = 'phone', port = '5971', gap = '500', cpu = '1'] = process.argv.slice(2);
const S = 'window.__carnivalScene', p = PROFILES[who];
await withBrowser('duel-tapper', Number(port), async (b) => {
  const { ev, s, errors } = await openPage(b, p, `http://localhost:${port}/?verb=carnival&place=${place}`);
  await waitFor(() => ev(`!!${S}?.debug && ${S}.sys.isActive()`), 180000, 'the scene');
  await sleep(4000);
  if (Number(cpu) > 1) await s('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
  const tap = async (x, y) => {
    if (p.touch) { await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  await ev(`(async () => { window.__j = await import('/src/scenes/carnival/jeopardy/jeopardyRuntime.ts'); window.__d = await import('/src/scenes/carnival/duel/duelSeam.ts'); ${S}._director.phase = 'boss'; ${S}.debug().startBoss(); window.__gaps = []; let l = performance.now(); const f = () => { const n = performance.now(); window.__gaps.push(n - l); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); })()`);
  await waitFor(() => ev(`${S}._boss?.state === 'fight'`), 30000, 'the fight');
  const t0 = Date.now(); let last = '', taps = 0;
  while (Date.now() - t0 < 60000) {
    const o = await ev(`(() => { const c = ${S}, b = c._boss; if (!b) return { boss: null }; const w = b.weakNow(), r = c.game.canvas.getBoundingClientRect(), v = c.cameras.main.worldView; return { boss: b.state, hp: Math.round((b.hp / b.maxHp) * 100), hearts: window.__j.activeJeopardy()?.health.hearts, beat: window.__d.activeDuel()?.state.beat, shots: c._fire.host ? c._fire.shots : -1, x: r.left + ((w.x - v.x) / v.width) * r.width, y: r.top + ((w.y - v.y) / v.height) * r.height }; })()`);
    const say = `${o.boss} hp ${o.hp} hearts ${o.hearts} shots ${o.shots}`;
    if (say !== last) console.log(((Date.now() - t0) / 1000).toFixed(1), o.beat, say); last = say;
    if (o.boss !== 'fight') break;
    await tap(o.x, o.y); taps++; await sleep(Number(gap));
  }
  const g = (await ev('window.__gaps')).slice(5).sort((a, c) => a - c);
  console.log(place, who, 'cpu', cpu, 'taps', taps, 'over after', ((Date.now() - t0) / 1000).toFixed(1), 's, frame ms middle', g[g.length >> 1].toFixed(0), '95th', g[Math.floor(g.length * 0.95)].toFixed(0), 'longest', g.at(-1).toFixed(0), 'errors', JSON.stringify(errors));
});

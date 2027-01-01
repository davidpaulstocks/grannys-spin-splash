/**
 * The first 30 s of a first-ever player, one frame and one line a second (fresh save, own browser context):
 *   node tools/deskfirst-probe.mjs <idle|late|click|stop|lawn|launcher|phone> [--port N] [--seconds N] [--out DIR] [--q "&deskfirst=0"]
 * idle: no input at all. late: idle, one real click at 12 s. click: a click on a creature every 700 ms.
 * lawn / launcher: one click on the grass / on the launcher at 2 s, then nothing.
 * stop: two clicks, then nothing. phone: 414x896 touch, no input.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, waitFor } from './freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const mode = argv[0] ?? 'idle';
const PORT = Number(flag('port', 5411));
const SECONDS = Number(flag('seconds', 30));
const out = flag('out', '');
const prof = PROFILES[mode === 'phone' ? 'phone' : 'desk'];
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1${flag('q', '')}`;
if (out) mkdirSync(out, { recursive: true });

/** What is on screen now: throws (all, the player's own), coins, creatures, every visible hint hand and ring. */
const LOOK = `(() => { const s = window.__carnivalScene, st = s.state;
  const im = (re) => s.children.list.filter((o) => o.visible && o.alpha > 0.05 && re.test(o.texture?.key ?? '')).map((o) => [Math.round(o.x), Math.round(o.y)]);
  return { run: Math.round(s.time.now - window.__t0), mode: st.mode, shots: s._fire.shots, own: st.ownShots, gold: Math.round(st.gold), held: !!st.coldOpenHolds,
    wave: s._director.stage.wave + ':' + s._director.stage.phase, boss: s._boss?.state ?? null,
    field: s._field.list.filter((t) => t.state === 'live').map((t) => [t.def.id, Math.round(t.x), Math.round(t.y)]),
    hands: im(/hint_?hand/i), rings: im(/idle-ring|desk-ring|teach-ring/), desk: window.__deskfirst?.() ?? null }; })()`;

await withBrowser('deskfirst', PORT, async (b) => {
  const pg = await openPage(b, prof, url);
  await waitFor(() => pg.ev('!!window.__carnivalScene?._fire && window.__carnivalScene._built'), 120000, 'play');
  await waitFor(() => pg.ev('!document.querySelector("#loading, #boot, .loading") || true'), 1000, 'x');
  await pg.ev('window.__t0 = window.__carnivalScene.time.now');
  const mouse = (type, x, y) => pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 });
  const clickOne = async () => {
    const p = await pg.ev(`(() => { const s = window.__carnivalScene, c = s.cameras.main, r = s.game.canvas.getBoundingClientRect();
      const t = s._field.list.filter((q) => q.state === 'live' && q.solid && q.x > 70 && q.x < 1210 && q.y > 110 && q.y < 400).sort((a, d) => d.y - a.y)[0]; if (!t) return null;
      const v = c.worldView; return { x: r.left + ((t.x - v.x) / v.width) * r.width, y: r.top + ((t.y - v.y) / v.height) * r.height }; })()`);
    console.log('  click', Date.now() - t0, p && [Math.round(p.x), Math.round(p.y)]);
    if (!p) return;
    await press(p);
  };
  const press = async (p) => {
    await mouse('mouseMoved', p.x, p.y); await mouse('mousePressed', p.x, p.y); await mouse('mouseReleased', p.x, p.y);
  };
  const t0 = Date.now();
  let clicks = 0;
  for (let i = 0; i <= SECONDS; i++) {
    while (Date.now() - t0 < i * 1000) {
      const t = Date.now() - t0;
      if (mode === 'click' && t > 1500 + clicks * 700) { clicks++; await clickOne(); }
      if (mode === 'late' && t > 12000 && clicks < 1) { clicks++; await clickOne(); }
      if (mode === 'stop' && t > 1500 + clicks * 700 && clicks < 2) { clicks++; await clickOne(); }
      if ((mode === 'lawn' || mode === 'launcher') && t > 2000 && clicks < 1) { clicks++; await press(mode === 'lawn' ? { x: 300, y: 600 } : { x: 640, y: 560 }); }
      await sleep(30);
    }
    console.log(i, JSON.stringify(await pg.ev(LOOK)));
    if (out) await pg.shot(join(out, `${mode}-${String(i).padStart(2, '0')}.jpg`));
  }
  console.log('errors', pg.errors);
  await pg.close();
});

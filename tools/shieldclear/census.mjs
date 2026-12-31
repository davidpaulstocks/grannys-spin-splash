/**
 * Every picture and word that shows on screen while a place's boss (or its waves) is played with throws, by texture key, for the
 * "what is this little symbol?" audit (docs/MYSTERY_SYMBOLS_AUDIT_2026-12-31.md). node tools/shieldclear/census.mjs [phone|desk]
 * --place antarctica [--waves 1] [--secs 45] [--port 5923] [--tag now]. A sheet's frames go to reports/shieldclear-census-*.jpg.
 */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'phone';
const PORT = Number(flag('port', 5923));
const SECS = Number(flag('secs', 45));
const PLACE = flag('place', 'antarctica');
const WAVES = flag('waves', '') !== '';
const TAG = flag('tag', 'now');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${PLACE}${flag('extra', '')}`;
const FREED = [
  'garden',
  'kitchen',
  'workshop',
  'toyshop',
  'funfair',
  'haunted',
  'sea',
  'disco',
  'wildwest',
  'speedboat',
];
const KEY = 'grannySpinSplash.save.v1';
await withBrowser('census', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await pg.ev(
    `(() => { const s = JSON.parse(localStorage.getItem('${KEY}') || '{}'); s.hasPlayed = true; s.carnivalFreed = Object.fromEntries(${JSON.stringify(FREED)}.map((f) => [f, 3])); delete s.carnivalLineup; localStorage.setItem('${KEY}', JSON.stringify(s)); })()`,
  );
  await pg.ev('window.__carnivalScene = undefined');
  await pg.s('Page.navigate', { url: url + '&r=2' });
  await waitFor(
    () =>
      pg.ev('!!window.__carnivalScene && window.__carnivalScene.debug().state().mode === "play"'),
    120000,
    'play',
  );
  await sleep(4000);
  if (!WAVES) {
    await pg.ev('window.__carnivalScene.debug().startBoss()');
    await waitFor(() => pg.ev('window.__carnivalScene._boss?.state === "fight"'), 30000, 'fight');
  }
  await pg.ev(`(() => { const out = window.__census = {}; const t0 = performance.now();
    const walk = (o, a, list) => { if (!o.visible || o.alpha <= 0.05) return; if (o.list && o.type === 'Container') { o.list.forEach((c) => walk(c, a * o.alpha, list)); return; } list.push(o); };
    window.__censusT = setInterval(() => { for (const s of window.__carnivalScene.game.scene.getScenes(true)) { const v = s.cameras.main.worldView, l = []; s.children.list.forEach((o) => walk(o, 1, l));
      for (const o of l) { const g = o.getBounds ? o.getBounds() : null; if (!g || g.right < v.x || g.x > v.right || g.bottom < v.y || g.y > v.bottom) continue;
        const k = o.type === 'Text' ? 'TEXT ' + o.text.slice(0, 24).replace(/[0-9]/g, '9') : o.type + ' ' + (o.texture?.key ?? ''); const e = (out[k] ??= { n: 0, at: Math.round(performance.now() - t0), w: Math.round(g.width), h: Math.round(g.height), x: Math.round(g.centerX - v.x), y: Math.round(g.centerY - v.y), d: o.depth }); e.n++; } } }, 150); })()`);
  let next = 0;
  const t0 = Date.now();
  let i = 0;
  let nextShot = 0;
  while (Date.now() - t0 < SECS * 1000) {
    const st = await pg
      .ev(
        `(() => { const s = window.__carnivalScene, b = s._boss; if (!s._field) return null; const v = s.cameras.main.worldView, r = s.game.canvas.getBoundingClientRect(); const live = s._field.list.filter((t) => t.state === 'live' && !t.isBoss); const w = b && b.state === 'fight' ? b.weakNow() : live[0]; if (!w) return null; return { x: r.left + (w.x - v.x) / v.width * r.width, y: r.top + (w.y - v.y) / v.height * r.height }; })()`,
      )
      .catch(() => null);
    if (Date.now() >= nextShot) {
      nextShot = Date.now() + 4000;
      await pg.shot(
        join(
          root,
          'reports',
          `shieldclear-census-${TAG}-${PLACE}-${prof}-${String(i++).padStart(2, '0')}.jpg`,
        ),
      );
    }
    if (st && Date.now() >= next) {
      next = Date.now() + 900;
      const drag = i % 2 === 1;
      const p = PROFILES[prof];
      const from = { x: p.w / 2, y: p.h * 0.8 };
      if (p.touch) {
        if (drag) {
          const dx = from.x - st.x,
            dy = from.y - st.y,
            n = Math.hypot(dx, dy);
          await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
          for (let k = 1; k <= 8; k++) {
            await pg.s('Input.dispatchTouchEvent', {
              type: 'touchMove',
              touchPoints: [{ x: from.x + (dx / n) * 14 * k, y: from.y + (dy / n) * 14 * k }],
            });
            await sleep(35);
          }
          await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else {
          await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [st] });
          await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        }
      } else
        for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
          await pg.s('Input.dispatchMouseEvent', {
            type,
            ...st,
            button: type === 'mouseMoved' ? 'none' : 'left',
            clickCount: 1,
          });
    }
    await sleep(30);
  }
  const c = await pg.ev('window.__census');
  for (const [k, e] of Object.entries(c).sort((a, z) => a[1].at - z[1].at))
    console.log(
      `${String(e.at).padStart(6)} n=${String(e.n).padEnd(5)} ${e.w}x${e.h} @${e.x},${e.y} d${e.d} ${k}`,
    );
  console.log('errors', pg.errors);
  await pg.close();
});

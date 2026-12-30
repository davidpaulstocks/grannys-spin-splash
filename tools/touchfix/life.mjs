// probe: how long do creatures stay on the near (bottom) part of the lawn? node tools/touchfix/life.mjs
import { withBrowser, openPage, sleep, waitFor } from '../freeaim/cdp.mjs';
const url = 'http://localhost:5801/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off';
await withBrowser('touchfix-life', 5801, async (b) => {
  const pg = await openPage(b, { w: 414, h: 896, scale: 3, touch: true }, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  const seen = new Map();
  const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const l = await pg.ev(`window.__carnivalScene._fire.host.hittables().filter(h=>h.kind==='target'&&h.ref).map(h=>[h.id,Math.round(h.x),Math.round(h.y),Math.round(h.r)])`);
    const now = Date.now() - t0;
    for (const [id, x, y, r] of l) { const e = seen.get(id) ?? { first: now, trail: [] }; e.last = now; e.trail.push([now, x, y, r]); seen.set(id, e); }
    await sleep(150);
  }
  for (const [id, e] of seen) { const ys = e.trail.map((q) => q[2]); console.log(id, 'life', e.last - e.first, 'ms  y', Math.min(...ys), '..', Math.max(...ys), ' first', e.trail[0].slice(1).join(','), ' last', e.trail.at(-1).slice(1).join(','), 'r', e.trail[0][3]); }
  await pg.close();
});

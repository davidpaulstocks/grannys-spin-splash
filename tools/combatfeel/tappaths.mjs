/** The tap's twin of pullpaths.mjs: taps near six standing marks (top, middle, bottom of the lawn); prints which mark was struck and the bomb's path. */
export default async function plan({ cap, ev }) {
  const touch = (t, c) => ev(`window.__cap.touch('${t}', ${c.x}, ${c.y})`);
  await cap('wait', 60, 60, 'start');
  const spots = [[560, -60], [760, 60], [500, 230], [700, 300], [600, 470], [780, 500]];
  await ev(`(() => {
    const h = window.__carnivalScene._fire.host;
    const marks = ${JSON.stringify(spots)}.map(([x, y], i) => ({ kind: 'target', id: 9000 + i, x, y, r: 60 }));
    window.__struck = [];
    h.assistTargets = () => marks.map((m) => ({ id: m.id, t: { x: m.x, y: m.y, r: m.r, vx: 0, vy: 0 } }));
    h.hittables = () => marks;
    h.onHit = (t) => { window.__struck.push(t.id); return true; };
    return true; })()`);
  for (const [ox, oy] of [[0, 25], [14, 32], [-12, 18], [8, 40]]) {
    for (let id = 0; id < spots.length; id++) {
      await cap('gap', 90, 90, 'gap');
      const c = await ev(`window.__cap.sc(${spots[id][0]}, ${spots[id][1]})`);
      const q = { x: c.x + ox, y: c.y + oy };
      await ev('window.__struck.length = 0; true');
      await touch('touchstart', q);
      await cap('t', 4, 9, 'down');
      await touch('touchend', q);
      const path = [];
      for (let i = 0; i < 36; i++) {
        await cap('t', 1, 9, 'flight');
        if (i % 4 === 0) path.push(await ev('(() => { const b = window.__carnivalScene._fire._bolts.find(q => q.alive && !q.held); return b ? [+b.x.toFixed(1), +b.y.toFixed(1)] : null; })()'));
      }
      console.log('TAP', ox, oy, id, JSON.stringify({ struck: await ev('window.__struck'), path }));
    }
  }
}

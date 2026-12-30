/** Do two builds aim and fly alike? The same six finger paths on an emptied field; prints the landing ring and the bomb's path of each (use as throwplan.mjs, and compare the lines). */
export default async function plan({ cap, ev, live, cssOf, P }) {
  const touch = (t, c) => ev(`window.__cap.touch('${t}', ${c.x}, ${c.y})`);
  await cap('wait', 60, 60, 'start');
  await ev('(() => { const h = window.__carnivalScene._fire.host; h.assistTargets = () => []; h.hittables = () => []; return true; })()');
  const { inf } = await live(); const m = await cssOf(inf.muzzle.x, inf.muzzle.y);
  for (const [dx, dy, n] of [[0, 3, 20], [1.5, 4, 25], [-1.5, 4, 25], [2.5, 6, 25], [-3, 5, 28], [0.4, 7, 26]]) {
    await cap('gap', 90, 90, 'gap');
    let f = { x: m.x, y: Math.min(P.h - 190, m.y + 20) }; const lands = [], path = [];
    await touch('touchstart', f);
    for (let i = 0; i < n; i++) { f = { x: f.x + dx, y: Math.min(P.h - 20, f.y + dy) }; await touch('touchmove', f); await cap('p', 1, 9, 'pull'); if (i % 4 === 3) { const l = (await ev('window.__cap.plan()')).landing; lands.push(l ? [+l.x.toFixed(1), +l.y.toFixed(1)] : null); } }
    await touch('touchend', f);
    for (let i = 0; i < 30; i++) { await cap('p', 1, 9, 'flight'); if (i % 3 === 0) path.push(await ev('(() => { const b = window.__carnivalScene._fire._bolts.find(q => q.alive && !q.held); return b ? [+b.x.toFixed(1), +b.y.toFixed(1)] : null; })()')); }
    console.log('PULL', dx, dy, JSON.stringify({ lands, path }));
  }
}

/** A pull with its marks full or lean, a near miss that hits nothing, and the miss's line while a boss winds up (same use as throwplan.mjs). */
export default async function plan({ cap, ev, live, cssOf, P }) {
  const touch = (t, c) => ev(`window.__cap.touch('${t}', ${c.x}, ${c.y})`);
  await cap('wait', 120, 120, 'the art comes in');
  const { inf } = await live(); const m = await cssOf(inf.muzzle.x, inf.muzzle.y);
  let f = { x: m.x, y: Math.min(P.h - 160, m.y + 30) };
  await touch('touchstart', f);
  for (let i = 0; i < 24; i++) { f = { x: f.x + 0.5, y: Math.min(P.h - 24, f.y + 6) }; await touch('touchmove', f); await cap('pull', 1, 1, 'pull'); }
  await cap('pull', 6, 1, 'held'); await touch('touchend', f); await cap('pull', 40, 1, 'after');
  // Near miss: the miss is told to the streak at a point just off a creature's edge, as water that lands there does.
  const near = await ev(`(() => { const s = window.__carnivalScene; const c = s._pieces().combo; const t = window.__cap.targets()[0]; return { keys: Object.keys(s._pieces()), chain: c.chain, t }; })()`);
  console.log('near', JSON.stringify(near).slice(0, 400));
  await ev('window.__carnivalScene.debug().startBoss(); true');
  let tell = 0;
  for (let i = 0; i < 900 && !tell; i += 2) {
    await cap('bossw', 2, 2, 'waiting for a wind-up');
    const st = await ev('(() => { const b = window.__carnivalScene._boss; const l = window.__lastshot?.(); return { t: b?.atk?.tell ?? 0, l }; })()');
    if (i % 60 === 0 && !(st.t > 0)) { const q = await cssOf(400, 330); await touch('touchstart', q); await cap('bossw', 2, 1, 'tap'); await touch('touchend', q); }
    if (st.t > 0 && st.l && st.l.ms < 1300) { tell = 1; console.log('wind-up', JSON.stringify(st)); await cap('tell', 3, 1, 'wind-up'); console.log(JSON.stringify(await ev('window.__lastshot()'))); }
  }
  console.log('tell seen', tell);
}

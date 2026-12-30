/** The throw, the miss and the chain, frame by frame: `node tools/combatfeel/cap.mjs 0 <tag> "<url-extra>" --plan=tools/combatfeel/throwplan.mjs`. Reads the debug hooks __throwfeel, __lastshot and __onebomb each frame into `extra`. */
export default async function plan({ cap, ev, mark, live, tapAt, cssOf, slowTarget, P, frames }) {
  const extras = [];
  const run = async (sc, n, every, label) => {
    for (let i = 0; i < n; i++) {
      await cap(sc, 1, 1, label);
      const e = await ev(`(() => { const s = window.__carnivalScene; const b = s._fire._bolts.find(q => q.alive && !q.held); const g = (n) => { try { return window[n] ? window[n]() : null; } catch (e) { return String(e); } }; return { t: g('__throwfeel'), l: g('__lastshot'), o: g('__onebomb'), bolt: b ? { x: b.img.x, y: b.img.y } : null, m: s._fire.host.muzzle() }; })()`);
      extras.push({ sc, i, ...e });
      Object.assign(frames[frames.length - 1], { extra: e });
    }
    void every;
  };
  const down = (c) => ev(`window.__cap.touch('touchstart', ${c.x}, ${c.y})`);
  const move = (c) => ev(`window.__cap.touch('touchmove', ${c.x}, ${c.y})`);
  const up = (c) => ev(`window.__cap.touch('touchend', ${c.x}, ${c.y})`);
  await cap('wait', 120, 120, 'the art comes in');
  // A tap on a creature.
  for (const [sc, chain] of [['tap', 0], ['chain3', 2], ['chain5', 4], ['chain8', 7], ['chain9', 9]]) {
    for (let k = 0; k < 4; k++) {
      const t = await slowTarget(sc + 'w', () => true, 'gang_mole');
      if (!t) break;
      const cur = (await ev('window.__cap.targets()')).find((q) => q.id === t.id) ?? t;
      const c = await cssOf(cur.x, cur.y); c.y += 10;
      if (chain) await ev(`window.__carnivalScene._pieces().combo.hit(performance.now()); window.__carnivalScene._pieces().combo.chain = ${chain}; true`);
      const name = `${sc}_${k}`;
      await mark(name, 'aim', { t: cur, css: c });
      await run(name, 2, 1, 'before'); await down(c); await run(name, 4, 1, 'down'); await up(c); await run(name, 95, 1, 'after');
      const hit = frames.some((f) => f.sc === name && f.log.some((e) => e.what === 'hits.hitTarget'));
      const n = frames.filter((f) => f.sc === name).map((f) => f.extra?.o?.chain);
      console.log(name, 'hit', hit, 'chain', Math.max(...n.filter(Number.isFinite)));
      if (hit) break;
    }
  }
  // A clear miss, then its line for 1.8 s; then a near miss.
  for (const [sc, lo, hi] of [['miss', 150, 9999], ['near', 28, 62]]) {
    for (let k = 0; k < 3; k++) {
      let best = null;
      for (let i = 0; i < 360 && !best; i += 6) {
        const { list, inf } = await live(); const span = inf.span;
        for (const fy of [0.3, 0.42, 0.55, 0.65]) for (let x = 360; x <= 920; x += 20) {
          const y = span.nearY - (span.nearY - span.backY) * fy;
          const d = Math.min(9999, ...list.map((t) => Math.hypot(t.x - x, t.y - y) - t.r));
          if (d > lo && d < hi && (!best || (sc === 'miss' && d > best.d))) best = { x, y, d };
        }
        if (!best) await cap(sc + 'w', 6, 6, 'waiting for room');
      }
      if (!best) break;
      await ev(`window.__carnivalScene._pieces().combo.hit(performance.now()); window.__carnivalScene._pieces().combo.chain = 5; true`);
      const c = await cssOf(best.x, best.y); const name = `${sc}_${k}`;
      await down(c); await run(name, 3, 1, 'down'); await up(c); await run(name, 190, 1, 'after');
      const own = frames.filter((f) => f.sc === name);
      const missed = own.some((f) => f.log.some((e) => e.what === 'water.miss'));
      const dots = own.filter((f) => (f.extra?.l?.shown ?? 0) > 0).length;
      console.log(name, 'missed', missed, 'chain at the end', own[own.length - 1].extra?.o?.chain, 'frames with dots', dots, 'gap', Math.round(best.d));
      if (missed) break;
    }
  }
  // A pull, held, then let go.
  const inf = (await live()).inf; const m = await cssOf(inf.muzzle.x, inf.muzzle.y);
  let f = { x: m.x, y: Math.min(P.h - 160, m.y + 30) };
  await down(f); await run('pull', 3, 1, 'down');
  for (let i = 0; i < 34; i++) { f = { x: f.x + 0.3, y: Math.min(P.h - 24, f.y + 6) }; await move(f); await run('pull', 1, 1, 'pull'); }
  await run('pull', 10, 1, 'held'); await up(f); await run('pull', 90, 1, 'after');
  void tapAt;
}

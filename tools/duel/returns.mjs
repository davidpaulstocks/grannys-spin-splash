/**
 * Plays a villain's gold throws in the real page ("splat it back", package D1) and checks them every frame.
 *   node tools/duel/returns.mjs [desk|phone] [--place garden] [--plan tap,late,short,long,none] [--secs 60] [--shots 1] [--port 5931] [--stand 1]
 * --plan is what to do with each throw in turn: tap it at once, tap it late (perfect), a short or a long pull at it, or nothing.
 * --stand 1 puts an empty part in the open window's place while that package is not built. Prints each throw's end, the most gold things
 * ever in the air, hearts lost, and the game's Poki start and stop calls in the fight; frames go to the scratch dir `--out`.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, waitFor, root } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'phone';
const P = PROFILES[prof];
const PORT = Number(flag('port', 5931));
const PLACE = flag('place', 'garden');
const PLAN = flag('plan', 'tap').split(',');
const SECS = Number(flag('secs', 60));
const SHOTS = Number(flag('shots', 0));
const OUT = flag('out', join(root, 'reports'));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=duel:on&place=${PLACE}${flag('extra', '')}`;
mkdirSync(OUT, { recursive: true });
await withBrowser('duel-returns', PORT, async (b) => {
  const pg = await openPage(b, P, url);
  const touch = (type, x, y) =>
    pg.s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const mouse = (type, x, y) =>
    pg.s('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: type === 'mouseMoved' ? 'none' : 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
      clickCount: 1,
    });
  const down = (x, y) => (P.touch ? touch('touchStart', x, y) : mouse('mousePressed', x, y));
  const move = (x, y) =>
    P.touch
      ? touch('touchMove', x, y)
      : pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
  const up = (x, y) => (P.touch ? touch('touchEnd') : mouse('mouseReleased', x, y));
  await waitFor(
    () => pg.ev('window.__carnivalScene.debug().state().mode === "play"'),
    120000,
    'play',
  );
  await sleep(1500);
  await pg.ev(`(async () => {
    const w = window.__d = { log: [], poki: [], most: 0, rims: 0, frames: 0, t0: performance.now(), hearts: null };
    const seam = await import('/src/scenes/carnival/duel/duelSeam.ts'); const live = await import('/src/scenes/carnival/duel/goldLive.ts'); const jr = await import('/src/scenes/carnival/jeopardy/jeopardyRuntime.ts');
    w.fight = () => seam.activeDuel(); w.gold = () => live.goldThing(); w.jeop = () => jr.activeJeopardy();
    const on = (e) => w.log.push({ at: Math.round(performance.now() - w.t0), type: e.type, id: e.q?.id, kind: e.q?.kind, ms: e.ms, perfect: e.perfect, stalled: e.stalled, hearts: w.jeop()?.health.hearts, mode: window.__carnivalScene.debug().state().mode, inv: w.jeop()?.health.invincible, shots: window.__carnivalScene._fire?.shots });
    const was = seam.duelSeam.window; seam.duelSeam.window = (h, f) => { const p = was?.(h, f); return { on: (e) => { on(e); p?.on?.(e); }, update: (dt) => p?.update?.(dt), destroy: () => p?.destroy?.() }; };
    for (const k of ['gameplayStart', 'gameplayStop']) { const sdk = window.PokiSDK; if (sdk) { const o = sdk[k].bind(sdk); sdk[k] = () => { w.poki.push(k + '@' + Math.round((performance.now() - w.t0) / 100) / 10); return o(); }; } }
  })()`);
  await pg.ev('window.__carnivalScene.debug().startBoss()');
  await waitFor(
    () => pg.ev('!!window.__carnivalScene._boss && window.__carnivalScene._boss.state === "fight"'),
    40000,
    'the fight',
  );
  await pg.ev(`(() => { const s = window.__carnivalScene, w = window.__d; w.poki0 = w.poki.length;
    s.events.on('postupdate', () => { const b = s._boss; if (!b) return; w.frames++;
      const dressed = b.missiles.filter((m) => m.on && m.dress).length; const back = s.children.list.filter((o) => o.visible && o.texture?.key?.startsWith('gold_rim_')).length;
      w.most = Math.max(w.most, dressed); w.rims = Math.max(w.rims, back);
      const g = b.missiles.find((m) => m.on && m.dress), bolts = (s._fire?._bolts ?? []).filter((q) => q.alive); w.trace ??= {}; const r = Math.round;
      if (g && w.fight()?.question) (w.trace[w.fight().question.id] ??= []).push({ l: r(w.fight().goldLeftMs), g: [r(g.x), r(g.y), r(g.hitR)], b: bolts.map((q) => [r(q.x), r(q.y), r(q.left), q.high ? 'high' : '', q.cageOnly ? 'cage' : '', q.held ? 'held' : '', r(q.angle * 57.3), q.hits.size]) }); });
    w.met = []; const host = s._fire?._host; if (host) { const say = (t) => { if (w.gold()) w.met.push('#' + w.fight()?.question?.id + ' ' + Math.round(w.fight()?.goldLeftMs) + ' ' + t); };
      const oh = host.onHit.bind(host); host.onHit = (q, ...a) => { say('hit ' + q.kind + ' ' + q.id + (q.id === w.gold()?.id ? ' GOLD' : '') + ' at ' + Math.round(q.x) + ',' + Math.round(q.y) + ' r' + Math.round(q.r)); return oh(q, ...a); };
      if (host.deflect) { const od = host.deflect.bind(host); host.deflect = (q, ...a) => { const v = od(q, ...a); if (v !== 'no') say('shield ' + v + ' ' + (q?.kind ?? 'nothing')); return v; }; } }
    const h = w.jeop()?.health; w.hs = []; if (h) for (const k of ['hit', 'heal', 'refill']) { const o = h[k].bind(h); h[k] = (...a) => { const was = h.hearts, v = o(...a); w.hs.push(k + ' ' + v + ' ' + was + '>' + h.hearts + ' @' + Math.round(performance.now() - w.t0)); return v; }; } })()`);
  const look = () =>
    pg.ev(`(() => { const s = window.__carnivalScene, w = window.__d, f = w.fight(), g = w.gold(), b = s._boss; const r = s.game.canvas.getBoundingClientRect(), v = s.cameras.main.worldView;
    const at = (p) => ({ x: r.left + (p.x - v.x) / v.width * r.width, y: r.top + (p.y - v.y) / v.height * r.height });
    const m = g && b?.missiles.find((q) => q.id === g.id); const mz = s._rig?.muzzle?.() ?? { x: v.centerX, y: v.bottom - 200 };
    return { over: !f || !b || b.beaten || s.debug().state().mode !== 'play', id: f?.question?.id, beat: f?.state.beat, left: f && f.gold ? f.goldLeftMs : null, gold: m ? at(m) : null, mz: at(mz), n: w.log.length }; })()`);
  const done = new Set();
  let shot = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < SECS * 1000) {
    const l = await look();
    if (
      l.over &&
      (await pg.ev('!window.__carnivalScene._boss || window.__carnivalScene._boss.beaten'))
    )
      break;
    if (l.gold && !done.has(l.id)) {
      const how = PLAN[(l.id ?? 0) % PLAN.length];
      const snap = SHOTS > shot;
      if (
        how === 'late'
          ? l.left < 560
          : how === 'none'
            ? l.left < 250
            : l.left < 1250 || l.left < 850
      ) {
        done.add(l.id);
        await pg.ev(
          `(() => { const w = window.__d, s = window.__carnivalScene; (w.tries ??= {})[${l.id}] = { left: Math.round(${l.left}), reload: s._fire?.reload?.ready?.(s.time.now), shield: w.jeop()?.shield?.on ?? w.jeop()?.health?.shield }; })()`,
        );
        if (snap) await pg.shot(join(OUT, `d1-${prof}-${how}-${shot}-0.jpg`));
        const g = (await look()).gold ?? l.gold;
        if (how === 'tap' || how === 'late') {
          if (!P.touch) await mouse('mouseMoved', g.x, g.y);
          await down(g.x, g.y);
          await up(g.x, g.y);
        } else if (how !== 'none') {
          const a = Math.atan2(l.mz.y - g.y, l.mz.x - g.x);
          const len = how === 'short' ? 45 : 170;
          const o = { x: l.mz.x, y: l.mz.y + 20 };
          await down(o.x, o.y);
          for (let i = 1; i <= 4; i++) {
            await move(o.x + (Math.cos(a) * len * i) / 4, o.y + (Math.sin(a) * len * i) / 4);
            await sleep(12);
          }
          await up(o.x + Math.cos(a) * len, o.y + Math.sin(a) * len);
        }
        if (snap) {
          for (let i = 1; i <= 9; i++)
            await pg.shot(join(OUT, `d1-${prof}-${how}-${shot}-${i}.jpg`));
          shot++;
        }
      }
    }
    await sleep(8);
  }
  const d = await pg.ev(
    '({ log: window.__d.log, most: window.__d.most, rims: window.__d.rims, frames: window.__d.frames, hs: window.__d.hs, met: window.__d.met, trace: window.__d.trace, tries: window.__d.tries ?? {}, poki: window.__d.poki.slice(window.__d.poki0), h: window.__d.jeop()?.health.hearts })',
  );
  console.log(
    `${prof} ${PLACE}: ${d.frames} frames, most gold missiles at once ${d.most}, most gold rims ${d.rims}, Poki calls in the fight [${d.poki.join(' ')}], hearts at the end ${d.h}`,
  );
  for (const f of d.log.filter((e) => e.type === 'flight')) {
    const end = d.log.find((e) => e.id === f.id && (e.type === 'returned' || e.type === 'landed'));
    const struck = d.log.find((e) => e.id === f.id && e.type === 'struck');
    const next = d.log.find((e) => e.type === 'flight' && e.id > f.id);
    console.log(
      `  #${f.id} ${f.kind} ${f.ms} ms, ${PLAN[f.id % PLAN.length]}: ${end ? `${end.type}${end.perfect ? ' PERFECT' : ''}${end.stalled ? ' STALLED' : ''} after ${end.at - f.at} ms` : 'cut off'}${struck ? `, struck ${struck.at - end.at} ms later` : ''}; hearts ${f.hearts} to ${next?.hearts ?? d.h}; shots ${f.shots} to ${end?.shots}, safe ${end?.inv}, mode ${end?.mode}, ${JSON.stringify(d.tries[f.id] ?? null)}`,
    );
  }
  if (flag('trace')) console.log('  met:', d.met?.join('\n    '));
  console.log('  hearts:', d.hs?.join('; '));
  if (flag('trace'))
    for (const f of d.log.filter((e) => e.type === 'landed'))
      console.log(
        `  trace #${f.id}\n` +
          (d.trace?.[f.id] ?? [])
            .filter((q) => q.b.length || q.l < 60)
            .map((q) => '   ' + JSON.stringify(q))
            .join('\n'),
      );
  if (flag('verbose')) console.log(JSON.stringify(d.log));
  console.log(
    '  beats:',
    d.log
      .map((e) => e.type)
      .join(' ')
      .slice(0, 700),
  );
  if (pg.errors.length) console.log('  errors', pg.errors.slice(0, 5));
  await pg.close();
});

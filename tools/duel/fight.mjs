/**
 * Whole boss fights with every part of the duel together, hand-stepped in headless Chrome with real touches or clicks, watched every frame.
 *   node tools/duel/fight.mjs <out dir> [place] [phone|desk] [stage] [port] [--play=all|none|idle|child] [--after=600] [--extra=&duel=0] [--shots=1] [--field=1] [--one=1] [--bare=1]
 * all: sends back every question; none: only throws at him; idle: never throws; child: sends back every other one.
 * Prints the beats, the most gold things at once, what stood round him while he was open and shut (by picture), hearts, page errors and
 * the order of Poki's start and stop calls, and with --shots writes NN-<beat>.jpg. --after: frames watched after he falls; --field=1 leaves the creatures already out; --one=1 stops after the first throw sent back; --bare=1 leaves out the juice and the dressing (to compare the work a frame).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openPage, PROFILES, sleep, waitFor, withBrowser } from '../freeaim/cdp.mjs';

const pos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const [out, place = 'garden', who = 'phone', stage = '1', port = '5971'] = pos;
const PLAY = flag('play', 'all');
const AFTER = Number(flag('after', 600));
const EXTRA = flag('extra', '');
const ONE = flag('one', '0') !== '0';
const SHOTS = flag('shots', '0') !== '0';
const P = PROFILES[who];
const KEY = 'grannySpinSplash.save.v1';
mkdirSync(out, { recursive: true });

const INPAGE = `(async () => {
  const S = () => window.__carnivalScene; let clock = 0, taken = false; const real = performance.now.bind(performance);
  const seam = await import('/src/scenes/carnival/duel/duelSeam.ts'); await import('/src/scenes/carnival/duel/duelParts.ts');
  const live = await import('/src/scenes/carnival/duel/goldLive.ts'); const jr = await import('/src/scenes/carnival/jeopardy/jeopardyRuntime.ts');
  const w = window.__f = { log: [], said: [], work: [], t: 0, poki: [], census: { open: {}, shut: {} }, frames: { open: 0, shut: 0 }, most: 0, trace: {}, met: [], struck: {}, bad: [], fight: () => seam.activeDuel(),
    step(n) { const loop = S().game.loop;
      if (!taken) { loop.sleep(); clock = loop.time + 100; const d0 = Date.now() - clock, p0 = real() - clock; Date.now = () => Math.round(d0 + clock); performance.now = () => p0 + clock; taken = true; }
      for (let i = 0; i < n; i++) { clock += 16.6667; this.t += 16.6667; const c0 = real(); loop.step(clock); if (this.fight()) this.work.push(real() - c0); this.look(); } return this.now(); },
    look() { const s = S(), b = s?._boss, f = this.fight(); if (!b || !f || b.state !== 'fight') return;
      const gold = b.missiles.filter((m) => m.on && m.dress).length; this.most = Math.max(this.most, gold + (f.question?.kind === 'lunge' && f.gold ? 1 : 0));
      const q0 = f.question; if (q0 && f.gold) { const R = Math.round, m = b.missiles.find((q) => q.on && q.dress) ?? b.target; (this.trace[q0.id] ??= []).push([R(f.goldLeftMs), [R(m.x), R(m.y)], s._fire.shots, (s._fire._bolts ?? []).filter((q) => q.alive).map((q) => [R(q.x), R(q.y), R(q.left), q.high ? 'high' : '', q.hits.size].join(' ')), this.met.splice(0).join(';')]); }
      const k = f.open ? 'open' : 'shut'; this.frames[k]++; const seen = new Set(); const t = b.target, W = b.weakNow();
      for (const o of s.children.list) { if (!o.visible || o.alpha < 0.05 || !o.texture) continue; const key = o.texture.key;
        if (!/ring|a2_|big-|guard|shield|lock|chance|orbit|bc_star|glow|cross|cursor|ready/i.test(key)) continue;
        if (Math.hypot(o.x - t.x, o.y - t.y) < t.size * 0.6) seen.add(key); }
      const beat = k === 'open' ? k : 'shut'; for (const key of seen) this.census[beat][key] = (this.census[beat][key] ?? 0) + 1;
      if (seen.has('guard-plate') && f.stage < 4) this.bad.push('plate at stage ' + f.stage); },
    now() { const s = S(), b = s?._boss, f = this.fight(); const st = s?.debug?.().state(); const o = { mode: st?.mode, state: b?.state, beaten: b?.beaten, n: this.log.length };
      if (!b) return o; const r = s.game.canvas.getBoundingClientRect(), v = s.cameras.main.worldView; const at = (p) => ({ x: r.left + (p.x - v.x) / v.width * r.width, y: r.top + (p.y - v.y) / v.height * r.height });
      const g = live.goldThing(), m = g && b.missiles.find((q) => q.id === g.id); return { ...o, hp: +(b.hp / b.maxHp).toFixed(3), beat: f?.state.beat, kind: f?.state.q?.kind, id: f?.state.q?.id, ms: f?.state.ms, gold: m ? at(m) : null, isGold: !!f?.gold, left: f?.goldLeftMs, weak: at(b.weakNow()), hearts: jr.activeJeopardy()?.health.hearts, stage: f?.stage, shield: f?.state.shield, card: !!jr.activeJeopardy()?.ko.cardUp }; } };
  if (${flag('bare', '0') !== '0'}) seam.duelSeam.juice = seam.duelSeam.dressing = null;
  const say = console.info; console.info = (...a) => { if (String(a[0]).startsWith('[pft] duel')) w.said.push(a[0]); say(...a); };
  const own = seam.duelSeam.dressing; seam.duelSeam.dressing = (h, f) => { const p = own?.(h, f); return { update: (dt) => p?.update?.(dt), destroy: () => p?.destroy?.(), on: (e) => { p?.on?.(e); w.log.push({ t: Math.round(w.t), hp: +(h.boss.hp / h.boss.maxHp).toFixed(3), hearts: jr.activeJeopardy()?.health.hearts, type: e.type, id: e.q?.id, kind: e.q?.kind, perfect: e.perfect, why: e.why, ms: e.ms, open: e.open, weak: e.weak, change: e.change, stalled: e.stalled, spent: e.spent, damage: e.damage }); } }; };
  const host = S()._fire._host, oh = host.onHit.bind(host); host.onHit = (q, ...a) => { w.met.push('hit ' + q.kind + ' ' + q.id); const at = q.isBoss || q.id === S()._boss?.target.id ? 'boss' : live.isGoldThing(q.id) ? 'gold' : q.kind; w.struck[at] = (w.struck[at] ?? 0) + 1; return oh(q, ...a); };
  if (host.deflect) { const od = host.deflect.bind(host); host.deflect = (q, ...a) => { const v = od(q, ...a); if (v !== 'no') w.met.push('shield ' + v); return v; }; }
  const sdk = window.PokiSDK ??= {}; for (const k of ['gameplayStart', 'gameplayStop']) { const o = sdk[k]?.bind(sdk); sdk[k] = () => { w.poki.push((k === 'gameplayStart' ? '+' : '-') + (w.t / 1000).toFixed(1)); return o?.(); }; }
  return Object.keys(seam.duelSeam).filter((k) => seam.duelSeam[k]); })()`;

await withBrowser('duel-fight', Number(port), async (browser) => {
  const url = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}&seed=1${EXTRA}`;
  const g = await openPage(browser, P, url);
  await g.ev(`(async () => { const { MAP_PLACES } = await import('/src/entities/world/mapPlaces.data.ts'); const s = JSON.parse(localStorage.getItem('${KEY}') || '{}'); s.hasPlayed = true;
    s.carnivalFreed = Object.fromEntries(MAP_PLACES.filter((p) => p.id !== '${place}').slice(0, ${Number(stage) - 1}).map((p) => [p.id, 3])); delete s.carnivalLineup; localStorage.setItem('${KEY}', JSON.stringify(s)); window.__carnivalScene = undefined; })()`);
  await g.s('Page.reload', {});
  await waitFor(() => g.ev('window.__carnivalScene?.debug().state().mode === "play"'), 120000, 'play');
  await sleep(4000);
  const parts = await waitFor(() => g.ev(INPAGE), 60000, 'the duel in the page');
  await g.ev('__f.step(20)');
  await g.ev('window.__carnivalScene.debug().startBoss(); true');
  let n;
  for (let i = 0; i < 300; i++) { n = await g.ev('__f.step(6)'); await sleep(15); if (n.state === 'fight') break; }
  if (flag('field', '0') === '0') await g.ev('for (const t of window.__carnivalScene._field.list) if (!t.isBoss) t.alive = false; true');
  await g.ev('__f.t0 = __f.t; true');
  console.log('==', place, who, 'stage', n.stage, 'play', PLAY, 'parts', parts.join(','));
  let thrown = 0;
  const press = async ({ x, y }) => {
    thrown++;
    if (P.touch) { await g.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await g.ev('__f.step(2)'); await g.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await g.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 });
  };
  let shots = 0, last = '', since = 0, asked = 0, goldAt = null; const took = {}, answered = []; const pending = [];
  const shot = async (what) => { if (SHOTS) await g.shot(join(out, `${place}-${who}-${String(shots++).padStart(2, '0')}-${what}.jpg`)); };
  const answers = (id) => PLAY === 'all' || (PLAY === 'child' && id % 2 === 1);
  for (let f = 0; f < 9000; f++) {
    n = await g.ev('__f.step(1)');
    if (n.beaten || n.state === 'done' || !n.state) break;
    if (ONE && took['open-throw'] && pending.every((q) => q[0] < f)) break;
    const beat = `${n.beat}-${n.kind ?? ''}`;
    if (beat !== last) { last = beat; took[beat] = (took[beat] ?? 0) + 1; if (took[beat] <= 2) for (const d of { open: [2, 9, 16, 40, 75], windup: [20, 45], flight: [15, 45], returned: [1, 6, 16], recover: [10], rest: [30] }[n.beat] ?? []) pending.push([f + d, `${beat}${took[beat]}-${d}`]); }
    for (const p of pending.filter((q) => q[0] === f)) await shot(p[1]);
    if (!P.touch && f % 10 === 0 && PLAY !== 'idle') { const at = n.gold ?? n.weak; await g.s('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at, button: 'none' }); }
    since++;
    if (n.mode !== 'play' || PLAY === 'idle') continue;
    if (n.isGold && answers(n.id)) {
      if (asked === n.id) { if (since > 40) { since = 0; await press(n.gold ?? n.weak); } continue; }
      goldAt ??= f;
      if (f - goldAt >= 30) { asked = n.id; goldAt = null; since = 0; answered.push(n.id); await press(n.gold ?? n.weak); }
      continue;
    }
    goldAt = null;
    if (since >= 55) { since = 0; await press(n.weak); }
  }
  const d = await g.ev('({ log: __f.log, trace: __f.trace, most: __f.most, census: __f.census, frames: __f.frames, struck: __f.struck, bad: [...new Set(__f.bad)], t0: __f.t0, t: __f.t })');
  for (const e of d.log) {
    const t = ((e.t - d.t0) / 1000).toFixed(1).padStart(5);
    if (e.type === 'hit') console.log(t, e.open ? 'OPEN HIT' : 'shut hit', e.weak ? 'weak' : 'body', e.damage.toFixed(2), 'hp', e.hp);
    else console.log(t, e.type, [e.kind, e.id && '#' + e.id, e.perfect && 'PERFECT', e.why, e.change, e.stalled && 'STALLED', e.spent && 'spent', e.ms && Math.round(e.ms) + ' ms', 'hearts ' + e.hearts].filter(Boolean).join(' '));
  }
  for (const e of d.log) if (e.type === 'landed' && answered.includes(e.id)) { console.log('  MISSED #' + e.id); for (const r of d.trace[e.id]) console.log('   ', JSON.stringify(r)); }
  console.log(`ended ${n.state} after ${((d.t - d.t0) / 1000).toFixed(1)} s; most gold at once ${d.most}; ${JSON.stringify(d.bad)}`);
  console.log('  what the throws met:', JSON.stringify(d.struck), 'of', thrown);
  for (const k of ['open', 'shut']) console.log(`  ${k} (${d.frames[k]} frames):`, Object.entries(d.census[k]).map(([a, b]) => `${a} ${Math.round((100 * b) / d.frames[k])}%`).join(', '));
  let modes = [], prev = '';
  for (let i = 0; i < AFTER / 6; i++) {
    const q = await g.ev(`(() => { const o = __f.step(6); return { ...o, scenes: window.__carnivalScene.game.scene.getScenes(true).map((s) => s.scene.key).join('+'), place: window.__carnivalScene._placeId ?? window.__carnivalScene.debug().state().placeId }; })()`);
    await sleep(12);
    const key = `${q.mode}/${q.state ?? '-'}/${q.scenes}/${q.place ?? ''}`;
    if (key !== prev) { prev = key; modes.push(`${(i * 0.1).toFixed(1)}s ${key}`); }
    if (i % 10 === 3) await shot(`after-${String(i).padStart(3, '0')}`);
  }
  console.log('after:', modes.join(' | '));
  const poki = await g.ev('__f.poki');
  const signs = poki.map((p) => p[0]).join('');
  console.log('poki', poki.join(' '), /\+\+|--/.test(signs) ? 'NOT ALTERNATING' : 'alternating');
  console.log(await g.ev('__f.said.join("\\n") + "\\nwork a frame, ms: middle " + __f.work.sort((a, b) => a - b)[__f.work.length >> 1].toFixed(2) + ", 95th of 100 " + __f.work[Math.floor(__f.work.length * 0.95)].toFixed(2)'));
  console.log('errors', g.errors.length, g.errors.slice(0, 3));
  writeFileSync(join(out, `${place}-${who}-${PLAY}.json`), JSON.stringify(d.log));
  await g.close();
});
process.exit(0);

/**
 * Combat-feel frame capture (docs/COMBAT_FEEL_2026-12-30.md, appendix A). Kept as text beside the document; to use it, copy it to
 * tools/combatfeel/cap.mjs. It hand-steps the live Carnival at 60 Hz in headless Chrome at 390x844 (touch; a tag starting "desk"
 * is 1280x720 with a mouse), screenshots every stepped frame around a throw, a hit, a miss and the boss's hits, and logs which
 * feedback calls fire on which frame (frames.json beside the pictures).
 *   node tools/combatfeel/cap.mjs <port> <tag> [url-extra] [lite]      e.g.  node tools/combatfeel/cap.mjs 5733 phone "&arm=tapfirst:on"
 * Start a dev server on <port> from a checkout nobody is merging into (a merge reloads the page mid-run), or let cdp.mjs start one.
 * Takes .claude/chrome.lock through tools/freeaim/cdp.mjs and tears its Chrome down afterwards. Output: reports/combatfeel-frames/<tag>/
 * (or $CF_OUT). The boss's health gates are stood down by hand before the final blow so one throw can finish him: capture use only.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, sleep, waitFor, root } from './cdp.mjs';

const ARGS = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const FLAG = (n, d) => { const a = process.argv.find((x) => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : d; };
const PORT = Number(ARGS[0] ?? 0); // 0 = start our own dev server on a free port
const TAG = ARGS[1] ?? 'phone';
const EXTRA = ARGS[2] ?? '';
const STEP_MS = Number(FLAG('step-ms', '16.6667')); // 66 = the slow-phone mode
const SEED = Number(FLAG('seed', '1'));
const DESK = TAG.startsWith('desk');
const LITE = ARGS[3] === 'lite';
const OUT = join(process.env.CF_OUT ?? join(root, 'reports', 'combatfeel-frames'), TAG);
mkdirSync(OUT, { recursive: true });
const P = DESK ? { w: 1280, h: 720, scale: 1, touch: false } : { w: 390, h: 844, scale: 2, touch: true };
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';

const INPAGE = `(() => {
  if (window.__cap) return true;
  const S = () => window.__carnivalScene;
  const realNow = performance.now.bind(performance);
  let clock = 0, taken = false, frame = 0;
  const log = [];
  const brief = (v) => typeof v === 'number' ? Math.round(v * 100) / 100 : typeof v === 'string' ? v.slice(0, 40) : typeof v === 'boolean' ? v : v == null ? null : Array.isArray(v) ? '[' + v.length + ']' : (v.def && v.def.id) ? 'T:' + v.def.id : (v.id && typeof v.id === 'string') ? 'id:' + v.id : '{}';
  const note = (what, a) => { if (log.length < 20000) log.push({ f: frame, what, a }); };
  const wrapObj = (obj, label, skip = []) => {
    if (!obj || obj.__capW) return; try { obj.__capW = true; } catch { return; }
    const names = new Set(); let proto = Object.getPrototypeOf(obj);
    while (proto && proto !== Object.prototype) { for (const n of Object.getOwnPropertyNames(proto)) { const d = Object.getOwnPropertyDescriptor(proto, n); if (n !== 'constructor' && d && typeof d.value === 'function') names.add(n); } proto = Object.getPrototypeOf(proto); }
    for (const n of names) { if (skip.includes(n)) continue; const f = obj[n]; try { obj[n] = function (...a) { note(label + '.' + n, a.map(brief).slice(0, 8)); return f.apply(this, a); }; } catch {} }
  };
  const instrument = () => {
    const s = S(); if (!s) return false;
    const QUIET = ['update', 'trail', '_step', '_take', '_emit', '_kill', 'destroy', 'clear', '_start', '_light', '_lightTint', '_ringTint'];
    wrapObj(s._fx, 'fx', QUIET); if (s._fx) { wrapObj(s._fx.impact, 'impact', QUIET); wrapObj(s._fx.water, 'water', [...QUIET, 'drip', 'stain', '_bit', '_one', '_move', '_stains']); wrapObj(s._fx.words, 'words', [...QUIET, '_place', '_layout']); wrapObj(s._fx.coinFx, 'coinFx', [...QUIET, '_fly', '_land', '_off', '_launch', '_glint']); }
    wrapObj(s._audio, 'audio', ['update', 'destroy', 'start', 'stop']);
    if (s._hits && !s._hits.__capHit) { s._hits.__capHit = true; const f = s._hits.hitTarget; s._hits.hitTarget = function (t, ...a) { note('hit.id', [t.id, !!t.isBoss, frame, t.def && t.def.id]); if (!struck.some(q => q.t === t)) struck.push({ t, f: frame }); return f.call(this, t, ...a); }; }
    wrapObj(s._hits, 'hits', ['destroy']);
    const cam = s.cameras && s.cameras.main; if (cam && !cam.__capW) { cam.__capW = true; for (const n of ['shake', 'flash', 'zoomTo', 'fade', 'pan']) { const f = cam[n]; cam[n] = function (...a) { note('cam.' + n, a.map(brief).slice(0, 4)); return f.apply(this, a); }; } }
    if (s._boss) { wrapObj(s._boss.dmg, 'bossDmg', ['update', 'destroy', 'banded', '_look', '_poseKey', 'weakOf', '_isOpen', '_weakPoint', 'guardPlate']); }
    const d = window.__depthFireLive && window.__depthFireLive(); if (d && !d.__capBend) { d.__capBend = true; const ob = d.bend.bind(d); d.bend = (lp, o, l) => { const r = ob(lp, o, l); window.__capLand = d.landing ? { x: d.landing.x, y: d.landing.y, u: d.landing.u, locked: d.landing.locked, f: frame } : null; return r; }; }
    return true;
  };
  if (navigator.vibrate && !navigator.__capW) { const v = navigator.vibrate.bind(navigator); try { navigator.vibrate = (p) => { note('vibrate', [JSON.stringify(p)]); return v(p); }; navigator.__capW = true; } catch {} }
  for (const C of [window.AudioScheduledSourceNode, window.AudioBufferSourceNode]) { if (!C || Object.prototype.hasOwnProperty.call(C.prototype, '__capW') || !Object.prototype.hasOwnProperty.call(C.prototype, 'start')) continue; const st = C.prototype.start; C.prototype.start = function (when, ...r) { try { note('audio.node', [this.constructor.name, Math.round(((when || this.context.currentTime) - this.context.currentTime) * 1000), this.buffer ? Math.round(this.buffer.duration * 1000) : 0]); } catch {} return st.call(this, when, ...r); }; C.prototype.__capW = true; }
  const sc = (x, y) => { const s = S(), r = s.game.canvas.getBoundingClientRect(), c = s.cameras.main; return { x: r.left + ((x - c.worldView.x) * c.zoom / s.scale.width) * r.width, y: r.top + ((y - c.worldView.y) * c.zoom / s.scale.height) * r.height }; };
  const targets = () => { const s = S(); const host = s._fire.host; return host.hittables().filter(h => h.kind === 'target' && h.ref).map(h => ({ id: h.id, x: h.x, y: h.y, r: h.r, kind: h.ref.def && h.ref.def.id, hp: h.ref.hp, maxHp: h.ref.maxHp, solid: !!h.ref.solid, state: h.ref.state, boss: !!h.ref.isBoss, size: h.ref.size, vx: h.ref.m ? h.ref.m.vx : 0, squash: h.ref.squash })); };
  // Bodies a hit has landed on (by reference: a finished one leaves the list of targets, its picture flies on).
  const struck = [];
  const bodies = () => { const o = {}; for (const { t } of struck) { if (!t.alive || !t.image || !t.image.active) continue; const im = t.image, base = t.baseScale * (t.tf ? t.tf.scaleMul() : 1); o[t.id] = { x: +im.x.toFixed(1), y: +im.y.toFixed(1), dsx: +(Math.abs(im.scaleX) / base - 1).toFixed(3), dsy: +(Math.abs(im.scaleY) / base - 1).toFixed(3), held: !!t.held, white: !!im.tintFill, vis: im.visible && im.alpha > 0.05, state: t.state }; } while (struck.length && struck[0].f < frame - 90) struck.shift(); return o; };
  // The page's own animations (the screen punch's kick, flash and dim) run on the browser's clock; here they are paused and set by the
  // hand clock, or a picture that takes 100 ms to photograph would show them long over.
  const mine = new Map();
  const pageAnims = () => {
    const live = document.getAnimations().filter(a => { const e = a.effect && a.effect.target; return e && (e.tagName === 'CANVAS' || (e.classList && e.classList.contains('punch'))); });
    for (const a of mine.keys()) if (!live.includes(a)) mine.delete(a);
    for (const a of live) { if (!mine.has(a)) { mine.set(a, clock); a.pause(); if (a.effect.target === S().game.canvas) { const kf = a.effect.getKeyframes().map(k => /translate3d\\(([-\\d.]+)px, ([-\\d.]+)px/.exec(k.transform || '')).filter(Boolean); note('punch.plan', [Math.max(0, ...kf.map(m => Math.hypot(+m[1], +m[2]))), a.effect.getComputedTiming().endTime]); } } const t = clock - mine.get(a); if (t >= a.effect.getComputedTiming().endTime) { mine.delete(a); a.finish(); } else a.currentTime = t; }
  };
  const api = {
    instrument,
    step(n = 1) {
      const s = S(); const loop = s.game.loop;
      if (!taken) { loop.sleep(); clock = loop.time + 100; const d0 = Date.now() - clock; const p0 = realNow() - clock; Date.now = () => Math.round(d0 + clock); performance.now = () => p0 + clock; taken = true; }
      for (let i = 0; i < n; i++) { clock += ${STEP_MS}; frame++; pageAnims(); loop.step(clock); pageAnims(); }
      return frame;
    },
    frame: () => frame,
    touch(type, x, y) {
      const canvas = S().game.canvas;
      if (${DESK}) {
        const map = { touchstart: 'mousedown', touchmove: 'mousemove', touchend: 'mouseup' };
        const o = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0, buttons: type === 'touchend' ? 0 : 1 };
        (type === 'touchstart' ? canvas : window).dispatchEvent(new MouseEvent(map[type], o));
        if (type !== 'touchstart') canvas.dispatchEvent(new MouseEvent(map[type], o));
        note('input.' + type, [Math.round(x), Math.round(y)]); return true;
      }
      const mk = () => new Touch({ identifier: 7, target: canvas, clientX: x, clientY: y, pageX: x, pageY: y, radiusX: 18, radiusY: 18, force: 0.5 });
      const base = { bubbles: true, cancelable: true, view: window };
      const list = type === 'touchend' ? [] : [mk()];
      canvas.dispatchEvent(new TouchEvent(type, { ...base, touches: list, targetTouches: list, changedTouches: [mk()] }));
      note('input.' + type, [Math.round(x), Math.round(y)]);
      return true;
    },
    sc, targets,
    info() {
      const s = S(); const d = window.__depthFireLive && window.__depthFireLive(); const m = s._fire.host.muzzle();
      const impl = s._fire.scheme && (s._fire.scheme._impl || s._fire.scheme);
      return { place: s._placeId, gun: s._fire.launcher && s._fire.launcher.gunId, launcher: s._fire.launcher && s._fire.launcher.id, muzzle: m, muzzleCss: sc(m.x, m.y), span: d ? { ...d.place.span } : null, arms: (() => { try { return JSON.parse(JSON.stringify(window.__arms)); } catch { return null; } })(), coarse: matchMedia('(pointer: coarse)').matches, touchPts: navigator.maxTouchPoints, scheme: impl && impl.constructor && impl.constructor.name, canvas: (() => { const r = s.game.canvas.getBoundingClientRect(); return { w: r.width, h: r.height, pw: s.game.canvas.width, ph: s.game.canvas.height }; })(), search: location.search, dpr: devicePixelRatio, st: s.debug().state() };
    },
    plan() { const s = S(); const impl = s._fire.scheme && (s._fire.scheme._impl || s._fire.scheme); const sl = impl && (impl._sling || impl); const pl = sl && sl.lastPlan; const d = window.__depthFireLive && window.__depthFireLive(); return { plan: pl ? { ...pl } : null, dragging: !!(sl && sl.dragging), landing: (window.__capLand && frame - window.__capLand.f <= 2) ? window.__capLand : null }; },
    snap(id) {
      const s = S(); const st = s.state || {}; const cam = s.cameras.main; const d3 = window.__stage3d && window.__stage3d._s;
      const bolts = s._fire._bolts.filter(b => b.alive).map(b => ({ x: Math.round(b.x), y: Math.round(b.y), size: +(b.size || 1).toFixed(2), left: Math.round(b.left) }));
      const t = id == null ? null : targets().find(q => q.id === id) || null;
      const boss = s._boss ? { state: s._boss.state, hp: +s._boss.hp.toFixed(2), max: s._boss.maxHp, vul: s._boss.vulnerable, sq: s._boss.target ? +(s._boss.target.squash || 0).toFixed(2) : 0 } : null;
      return { f: frame, freeze: Math.round(st.freezeMs || 0), slow: Math.round(st.slowMs || 0), bolts, t: t ? { x: Math.round(t.x), y: Math.round(t.y), sq: +(t.squash || 0).toFixed(2), state: t.state, hp: t.hp } : null, cam: { z: +cam.zoom.toFixed(4), sx: +cam.scrollX.toFixed(1), sy: +cam.scrollY.toFixed(1), shake: !!(cam.shakeEffect && cam.shakeEffect.isRunning), flash: !!(cam.flashEffect && cam.flashEffect.isRunning) }, d3: d3 ? { dolly: +d3.dolly.x.toFixed(4), jx: +d3.jx.x.toFixed(4), jy: +d3.jy.x.toFixed(4), charge: +d3.charge.toFixed(2) } : null, boss, canvasT: [...document.querySelectorAll('canvas')].map(c => c.style.transform || getComputedStyle(c).transform).slice(0, 3), punch: (() => { const e = document.getElementById('punch-flash'), d = document.getElementById('punch-dim'); return [e ? +getComputedStyle(e).opacity : null, d ? +getComputedStyle(d).opacity : null]; })(), hs: bodies(), gold: st.gold, chain: s._combo && s._combo.chain, n: s._field ? s._field.list.filter(q => q.alive).length : 0 };
    },
    takeLog() { const l = log.splice(0, log.length); return l; },
    boss: () => { const b = S()._boss; if (!b) return null; const w = b.weakNow(); return { state: b.state, hp: b.hp, max: b.maxHp, vul: b.vulnerable, weak: w, weakCss: sc(w.x, w.y), body: { x: b.target.x, y: b.target.y, size: b.target.size }, bodyCss: sc(b.target.x, b.target.y) }; },
  };
  window.__cap = api; return true;
})()`;

await withBrowser('combatfeel-' + TAG, PORT, async (browser, port) => {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: P.w, height: P.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Page.frameNavigated' && !d.params.frame.parentId) console.log('navigated', d.params.frame.url); });
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 400)); });
  const ev = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.scale, mobile: P.touch });
  if (P.touch) { await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await s('Emulation.setUserAgentOverride', { userAgent: IPHONE_UA, platform: 'iPhone' }); }
  const url = `http://127.0.0.1:${port}/?cap=1${EXTRA}`;
  await s('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { let a = ${SEED} >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();` });
  await s('Page.navigate', { url });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug && !!window.__carnivalScene._fire && !!window.__carnivalScene._fire.host'), 180000, 'the carnival scene');
  // a cold dev server may reload the page once after optimising its dependencies: wait until the scene is the same for a second
  for (let i = 0; i < 40; i++) { await ev('window.__capMark = window.__capMark || Math.random()'); const a = await ev('window.__capMark'); await sleep(700); const ok = await ev('!!window.__carnivalScene && !!window.__carnivalScene._fire && !!window.__carnivalScene._fire.host').catch(() => false); const b = await ev('window.__capMark').catch(() => null); if (ok && a === b) break; await sleep(500); }
  await ev(INPAGE); await ev('window.__cap.instrument()');
  const frames = []; const marks = []; let shotN = 0;
  const shot = async (sc, label) => {
    const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 74, clip: { x: 0, y: 0, width: P.w, height: P.h, scale: 1 / P.scale } });
    const name = `${sc}_${String(shotN++).padStart(4, '0')}.jpg`;
    writeFileSync(join(OUT, name), Buffer.from(r.data, 'base64'));
    return name;
  };
  let watch = null;
  /** Steps `n` frames; screenshots every `every`th; records a snap each frame. */
  const cap = async (sc, n, every = 1, label = '') => {
    for (let i = 0; i < n; i++) {
      await ev('window.__cap.step(1)');
      const snap = await ev(`window.__cap.snap(${watch == null ? 'null' : watch})`);
      const lg = await ev('window.__cap.takeLog()');
      const file = i % every === 0 ? await shot(sc) : null;
      frames.push({ sc, label, file, ...snap, log: lg });
    }
  };
  const mark = async (sc, what, extra = {}) => { marks.push({ sc, what, f: await ev('window.__cap.frame()'), ...extra }); };
  const info0 = await ev('window.__cap.info()');
  const save = async (why) => { let infoEnd = null; try { infoEnd = await ev('window.__cap.info()'); } catch {} writeFileSync(join(OUT, 'frames.json'), JSON.stringify({ tag: TAG, stepMs: STEP_MS, seed: SEED, url, profile: P, info0, infoEnd, marks, errors, why, frames }, null, 0)); };
  try {
  console.log('info', JSON.stringify(info0));

  // ---- Scenario 0: the opening seconds, one frame in six
  watch = null;
  await cap('s0open', 120, 6, 'opening overview');
  const live = async () => { const list = await ev('window.__cap.targets()'); const inf = await ev('window.__cap.info()'); const span = inf.span; return { list, inf, ok: list.filter(t => !t.boss && t.solid && t.state === 'live' && (!span || (t.y > span.backY + 30 && t.y < span.nearY + 30)) && t.x > 330 && t.x < 950) }; };
  /** A slow creature (moved under `px` in 6 frames) passing `want`; spawns `spawn` if none comes. */
  const slowTarget = async (sc, want = () => true, spawn = null, px = 14, maxFrames = 480) => {
    for (let i = 0; i < maxFrames; i += 6) {
      const a = (await live()).ok.filter(want);
      await cap(sc, 6, 6, 'waiting');
      const b = (await live()).ok.filter(want);
      const c = b.map(t => ({ t, was: a.find(q => q.id === t.id) })).filter(q => q.was && Math.hypot(q.t.x - q.was.x, q.t.y - q.was.y) < px).map(q => q.t);
      if (c.length) return c.sort((p, q) => q.y - p.y)[0];
      if (spawn && i % 60 === 30) await ev(`window.__carnivalScene.debug().spawn(${JSON.stringify(spawn)})`);
    }
    return null;
  };
  const cssOf = (x, y) => ev(`window.__cap.sc(${x}, ${y})`);
  const tapAt = async (sc, css, framesAfter, label, held = 3) => {
    await ev(`window.__cap.touch('touchstart', ${css.x}, ${css.y})`); await mark(sc, 'touch down', { css });
    await cap(sc, held, 1, label);
    await ev(`window.__cap.touch('touchend', ${css.x}, ${css.y})`); await mark(sc, 'release');
    await cap(sc, framesAfter, 1, label);
  };
  const wasHitId = (sc, id) => frames.some(f => f.sc === sc && f.log.some(e => e.what === 'hit.id')) && frames.filter(f => f.sc === sc).flatMap(f => f.log).find(e => e.what === 'hit.id').a[0] === id;
  const wasHit = (sc, kind, id) => wasHitId(sc, id) || frames.some(f => f.sc === sc && f.log.some(e => e.what === 'hits.hitTarget' && e.a[0] === 'T:' + kind && e.a[5] !== undefined && Math.abs(e.a[5]) <= 1.01));
  /** Tap a slow creature and record it; tries again (a new scenario name) until the bomb's own hit lands on it. */
  const tapHit = async (base, label, want, spawn = null, framesAfter = 84, tries = 4) => {
    for (let k = 1; k <= tries; k++) {
      const sc = `${base}_${k}`; const t = await slowTarget(sc, want, spawn); if (!t) { console.log(sc, 'no target'); continue; }
      watch = t.id; await cap(sc, 3, 1, label + ' (before)');
      const cur = (await ev('window.__cap.targets()')).find(q => q.id === t.id) || t; const css = await cssOf(cur.x, cur.y);
      await mark(sc, 'target', { t: cur });
      await tapAt(sc, { x: css.x, y: css.y + 10 }, framesAfter, label);
      const ok = wasHitId(sc, t.id); console.log(sc, cur.kind, 'hit', ok); if (ok) return { sc, t: cur };
      await cap('sx', 30, 10, 'gap');
    }
    return null;
  };
  const results = {};

  // `--plan=<file>`: that file's own scenarios instead of the ones below.
  if (FLAG('plan')) { await (await import(join(root, FLAG('plan')))).default({ cap, ev, mark, live, tapAt, cssOf, slowTarget, P, DESK, frames }); await save('plan'); console.log('plan done; errors', errors.length, errors.slice(0, 3)); await browser.send('Target.closeTarget', { targetId }); return; }

  // ---- Scenario 1: the first throw of a first-ever session (tap on the first creature)
  results.first = await tapHit('s1first', 'first throw of the session: tap', () => true, null, 90, 1);
  // two more throws spend the forgiving first shots (not recorded frame by frame)
  for (let k = 0; k < 2; k++) { const { ok } = await live(); const t = ok[0]; if (t) { const c = await cssOf(t.x, t.y); watch = t.id; await ev(`window.__cap.touch('touchstart', ${c.x}, ${c.y + 10})`); await cap('sx', 3, 3); await ev(`window.__cap.touch('touchend', ${c.x}, ${c.y + 10})`); } await cap('sx', 84, 12, 'filler throw'); }

  // ---- Scenario 2: an ordinary tap hit on a one-hit creature standing on the lawn
  results.tap = await tapHit('s2tap', 'ordinary tap hit', (t) => t.maxHp <= 1 && (LITE || /^gang_|duck|chicken|cupcake|piggy|flamingo/.test(t.kind || '')), LITE ? null : 'gang_pip');
  if (LITE) results.tap2 = await tapHit('s2btap', 'another ordinary tap hit', (t) => t.maxHp <= 1, null);
  await cap('sx', 30, 10, 'gap');

  // ---- Scenario 3: a pulled throw (closed loop on the landing ring), from touch down to after the hit
  for (let k = 1; k <= 3 && !DESK && !LITE; k++) {
    const sc = `s3pull_${k}`; const t = await slowTarget(sc, (q) => q.maxHp <= 1 && /^gang_|duck|chicken|cupcake|piggy|flamingo/.test(q.kind || ''), 'gang_pip');
    if (!t) { console.log(sc, 'no target'); continue; }
    watch = t.id; await mark(sc, 'target', { t });
    const inf = await ev('window.__cap.info()'); const m = inf.muzzleCss; const kCss = (await cssOf(100, 0)).x - (await cssOf(0, 0)).x; const cpl = kCss / 100;
    let f = { x: m.x + 14, y: Math.min(P.h - 120, m.y + 40) }; const anchor = { ...f };
    await cap(sc, 3, 1, 'pull (before)');
    await ev(`window.__cap.touch('touchstart', ${f.x}, ${f.y})`); await mark(sc, 'touch down', { css: f });
    await cap(sc, 2, 1, 'pull');
    let ok = 0, steps = 0, last = null;
    for (; steps < 120; steps++) {
      const cur = (await ev('window.__cap.targets()')).find(q => q.id === t.id); if (!cur) break;
      const pl = await ev('window.__cap.plan()'); const land = pl.landing; last = pl;
      if (!land) f = { x: f.x, y: Math.min(P.h - 30, f.y + 6) };
      else {
        const ex = cur.x - land.x, ey = cur.y - land.y; const err = Math.hypot(ex, ey);
        const dy = Math.max(-9, Math.min(9, -ey * cpl * 0.7)); const dx = Math.max(-9, Math.min(9, -ex * cpl * 0.42));
        f = { x: Math.min(P.w - 6, Math.max(6, f.x + dx)), y: Math.min(P.h - 30, Math.max(anchor.y - 30, f.y + dy)) };
        ok = (err < cur.r * 0.55 || land.locked) ? ok + 1 : 0;
      }
      await ev(`window.__cap.touch('touchmove', ${f.x}, ${f.y})`);
      await cap(sc, 1, 1, 'pull');
      if (ok >= 7) break;
    }
    await mark(sc, 'pull settled', { steps, finger: f, anchor, plan: last });
    await cap(sc, 5, 1, 'pull held');
    await ev(`window.__cap.touch('touchend', ${f.x}, ${f.y})`); await mark(sc, 'release');
    await cap(sc, 96, 1, 'pulled throw');
    const hit = wasHit(sc, t.kind, t.id); console.log(sc, t.kind, 'steps', steps, 'hit', hit); results.pull = { sc, hit };
    if (hit) break; await cap('sx', 30, 10, 'gap');
  }
  await cap('sx', 30, 10, 'gap');

  // ---- Scenario 4: a true miss (a tap on lawn with no creature within reach of the finger's help)
  for (let k = 1; k <= 3; k++) {
    const sc = `s4miss_${k}`; watch = null; let best = null;
    for (let i = 0; i < 360 && !best; i += 6) {
      const { list, inf } = await live(); const span = inf.span; const cand = [];
      for (const fy of [0.3, 0.42, 0.55]) for (let x = 360; x <= 920; x += 40) { const y = span ? span.nearY - (span.nearY - span.backY) * fy : 430 - 420 * fy; const dmin = Math.min(9999, ...list.map(t => Math.hypot(t.x - x, t.y - y) - t.r)); cand.push({ x, y, d: dmin }); }
      const c = cand.sort((a, b) => b.d - a.d)[0]; if (c && c.d > 170) best = c; else await cap(sc, 6, 6, 'waiting for room');
    }
    if (!best) { console.log(sc, 'no room'); continue; }
    best.css = await cssOf(best.x, best.y); await mark(sc, 'aim at empty lawn', { best });
    await cap(sc, 3, 1, 'miss (before)');
    await tapAt(sc, best.css, 84, 'miss');
    const missed = frames.some(f => f.sc === sc && f.log.some(e => e.what === 'water.miss')); console.log(sc, 'missed', missed, 'room', Math.round(best.d)); results.miss = { sc, missed };
    if (missed) break; await cap('sx', 30, 10, 'gap');
  }
  await cap('sx', 30, 10, 'gap');

  // ---- Scenario 5: a creature that takes more than one hit: the first hit (it stands), then the hit that finishes it
  if (!LITE) {
    await ev(`window.__carnivalScene.debug().spawn('gang_snail')`); await cap('sx', 30, 10, 'gap');
    const r5 = await tapHit('s5multi', 'first hit on a three-hit creature', (t) => t.maxHp > 1 && t.hp > 1, 'gang_snail', 70, 3); results.multi = r5;
    if (r5) { for (let n = 0; n < 2; n++) { const cur = (await ev('window.__cap.targets()')).find(q => q.id === r5.t.id); if (!cur) break; const css = await cssOf(cur.x, cur.y); await mark(`s5more_${n}`, 'target', { t: cur }); await cap(`s5more_${n}`, 2, 1, 'next hit (before)'); await tapAt(`s5more_${n}`, { x: css.x, y: css.y + 10 }, 70, 'next hit on the same creature'); } }
  }

  // ---- Scenario 6: the boss: entrance overview, a tapped weak-point hit, a body hit, a pulled weak-point hit, the final blow
  {
    watch = null;
    // he may have come and been beaten by himself already (a long run): then he is asked for again
    for (let n = 0, on = false; n < 2 && !on; n++) {
      await ev('window.__carnivalScene.debug().startBoss(); true');
      for (let i = 0; i < 900 && !on; i += 6) { await cap('s6in', 6, 6, 'boss entrance'); const b = await ev('window.__cap.boss()'); on = !!b && b.state === 'fight'; }
    }
    await ev('window.__cap.instrument()');
    await cap('s6in', 40, 8, 'fight begins');
    let b = await ev('window.__cap.boss()'); console.log('boss', JSON.stringify(b));
    // at a slow frame rate the fight may be old by now, and one hit then takes all of him (the rubber band multiplies by the fight's age): the fight is made young and he is made well again before each hit
    const well = () => ev(`(() => { const b = window.__carnivalScene._boss; if (!b || b.state !== 'fight') return false; b._ms = 0; if (b.hp > b.maxHp * 0.6) return false; try { const c = b.dmg.pace.stand._clock; c._next = 99; c.left = 0; } catch (e) {} b.hp = b.maxHp; return true; })()`);
    if (b) await well();
    if (b) {
      for (let i = 0; i < 300 && !(b = await ev('window.__cap.boss()')).vul; i += 6) await cap('s6in', 6, 6, 'waiting for vulnerable');
      await mark('s6weak', 'boss before', { b });
      await cap('s6weak', 3, 1, 'boss weak-point hit (before)');
      b = await ev('window.__cap.boss()');
      await tapAt('s6weak', { x: b.weakCss.x, y: b.weakCss.y + 10 }, 84, 'boss weak-point hit (tap)');
      b = await ev('window.__cap.boss()'); await mark('s6weak', 'boss after', { b });
      await well();
      const off = b.body.size * 0.3; const bodyPt = await cssOf(b.body.x + (b.weak.x > b.body.x ? -off : off), b.body.y + b.body.size * 0.28);
      await mark('s6body', 'boss before', { b });
      await cap('s6body', 3, 1, 'boss body hit (before)');
      await tapAt('s6body', { x: bodyPt.x, y: bodyPt.y }, 84, 'boss body hit (tap)');
      b = await ev('window.__cap.boss()'); await mark('s6body', 'boss after', { b });
      await well();
      if (!DESK && !LITE) {
        // a pulled throw at him: straight back from below the launcher, held until the ring is on his weak point or for 40 frames
        const sc = 's6pull'; const inf = await ev('window.__cap.info()'); const m = inf.muzzleCss; const kCss = (await cssOf(100, 0)).x - (await cssOf(0, 0)).x; const cpl = kCss / 100;
        let f = { x: m.x, y: Math.min(P.h - 120, m.y + 40) }; const anchor = { ...f };
        await mark(sc, 'boss before', { b }); await cap(sc, 3, 1, 'pulled throw at the boss (before)');
        await ev(`window.__cap.touch('touchstart', ${f.x}, ${f.y})`); await mark(sc, 'touch down', { css: f }); await cap(sc, 2, 1, 'pull');
        let ok = 0, steps = 0, last = null;
        for (; steps < 90; steps++) {
          b = await ev('window.__cap.boss()'); const pl = await ev('window.__cap.plan()'); const land = pl.landing; last = pl;
          if (!land) f = { x: f.x, y: Math.min(P.h - 30, f.y + 6) };
          else { const ex = b.weak.x - land.x, ey = b.body.y - land.y; const dy = Math.max(-9, Math.min(9, -ey * cpl * 0.7)); const dx = Math.max(-9, Math.min(9, -ex * cpl * 0.42)); f = { x: Math.min(P.w - 6, Math.max(6, f.x + dx)), y: Math.min(P.h - 30, Math.max(anchor.y - 30, f.y + dy)) }; ok = (pl.plan && pl.plan.hit) ? ok + 1 : 0; }
          await ev(`window.__cap.touch('touchmove', ${f.x}, ${f.y})`); await cap(sc, 1, 1, 'pull'); if (ok >= 8) break;
        }
        await mark(sc, 'pull settled', { steps, finger: f, anchor, plan: last });
        await ev(`window.__cap.touch('touchend', ${f.x}, ${f.y})`); await mark(sc, 'release'); await cap(sc, 96, 1, 'pulled throw at the boss');
        b = await ev('window.__cap.boss()'); await mark(sc, 'boss after', { b });
      }
      // the final blow (his health gates are stood down first so one throw can finish him; the blow itself is the game's own)
      // a bomb he has thrown, or a creature, may take the throw: such a try is kept as 's6missed' and thrown again
      for (let k = 1; k <= 5; k++) {
        await ev('(() => { const b = window.__carnivalScene._boss; try { const c = b.dmg.pace.stand._clock; c._next = 99; c.left = 0; } catch (e) {} b.hp = 0.25; return true; })()');
        for (let i = 0; i < 300 && !(b = await ev('window.__cap.boss()')).vul; i += 6) await cap('s6in', 6, 6, 'waiting for vulnerable');
        b = await ev('window.__cap.boss()'); await mark('s6final', 'boss before', { b });
        await cap('s6final', 3, 1, 'final blow (before)');
        await tapAt('s6final', { x: b.weakCss.x, y: b.weakCss.y + 10 }, LITE ? 60 : 150, 'final blow on the boss');
        b = await ev('window.__cap.boss()'); console.log('final blow, try', k, b && b.state);
        if (k === 5 || !b || b.state !== 'fight') break;
        for (const q of [...frames, ...marks]) if (q.sc === 's6final') q.sc = 's6missed';
      }
      await cap('s6final', LITE ? 60 : 420, 3, 'after the fall');
      await mark('s6final', 'boss after', { b: await ev('window.__cap.boss()') });
    }
  }
  console.log('results', JSON.stringify(results));
  } catch (e) { console.log('scenario error', String(e).slice(0, 300)); await save('error'); throw e; }
  await save('ok');
  console.log('done', frames.length, 'frames,', shotN, 'shots; errors', errors.length, errors.slice(0, 3));
  await browser.send('Target.closeTarget', { targetId });
});

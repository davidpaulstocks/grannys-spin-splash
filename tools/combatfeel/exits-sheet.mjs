/**
 * A frame sheet of every way a creature leaves, and of one splat on the glass (docs/COMBAT_FEEL_2026-12-30.md, U9): one row a creature,
 * hand-stepped at 60 Hz on a 390x844 phone (--desk: 1280x720). The hits are made by hand on the real hit path, not thrown.
 *   node tools/combatfeel/exits-sheet.mjs [out.jpg] [--desk] [--extra="&feel=min"] [--ids=gang_pip,balloons] [--glass]
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { withBrowser, sleep, waitFor, root } from './cdp.mjs';

const FLAG = (n, d) => { const a = process.argv.find((x) => x === '--' + n || x.startsWith('--' + n + '=')); return a === undefined ? d : a.includes('=') ? a.slice(n.length + 3) : true; };
const OUT = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? join(root, 'reports', 'exits-classes-phone.jpg');
const DESK = !!FLAG('desk', false);
const GLASS = !!FLAG('glass', false);
const IDS = String(FLAG('ids', GLASS ? 'gang_pip,gang_crowling' : 'gang_pip,gang_crowling,balloon_dog,gang_snail,gang_slug,cupcake')).split(',');
const AT = GLASS ? [0, 2, 5, 9, 13, 16, 19, 23, 28, 35, 42, 48, 56, 66, 76] : [0, 1, 3, 5, 8, 12, 16, 20, 25, 30, 36, 42, 48, 54];
const STEP_MS = 16.6667;
const P = DESK ? { w: 1280, h: 720, scale: 1 } : { w: 390, h: 844, scale: 2 };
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
  const api = {
    instrument,
    step(n = 1) {
      const s = S(); const loop = s.game.loop;
      if (!taken) { loop.sleep(); clock = loop.time + 100; const d0 = Date.now() - clock; const p0 = realNow() - clock; Date.now = () => Math.round(d0 + clock); performance.now = () => p0 + clock; taken = true; }
      for (let i = 0; i < n; i++) { clock += ${STEP_MS}; frame++; loop.step(clock); }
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
      return { f: frame, freeze: Math.round(st.freezeMs || 0), slow: Math.round(st.slowMs || 0), bolts, t: t ? { x: Math.round(t.x), y: Math.round(t.y), sq: +(t.squash || 0).toFixed(2), state: t.state, hp: t.hp } : null, cam: { z: +cam.zoom.toFixed(4), sx: +cam.scrollX.toFixed(1), sy: +cam.scrollY.toFixed(1), shake: !!(cam.shakeEffect && cam.shakeEffect.isRunning), flash: !!(cam.flashEffect && cam.flashEffect.isRunning) }, d3: d3 ? { dolly: +d3.dolly.x.toFixed(4), jx: +d3.jx.x.toFixed(4), jy: +d3.jy.x.toFixed(4), charge: +d3.charge.toFixed(2) } : null, boss, canvasT: [...document.querySelectorAll('canvas')].map(c => c.style.transform || getComputedStyle(c).transform).slice(0, 3), gold: st.gold, chain: s._combo && s._combo.chain, n: s._field ? s._field.list.filter(q => q.alive).length : 0 };
    },
    takeLog() { const l = log.splice(0, log.length); return l; },
    boss: () => { const b = S()._boss; if (!b) return null; const w = b.weakNow(); return { state: b.state, hp: b.hp, max: b.maxHp, vul: b.vulnerable, weak: w, weakCss: sc(w.x, w.y), body: { x: b.target.x, y: b.target.y, size: b.target.size }, bodyCss: sc(b.target.x, b.target.y) }; },
  };
  window.__cap = api; return true;
})()`;
await withBrowser('exits-sheet', 0, async (browser, port) => {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: P.w, height: P.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 400)); });
  const ev = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront');
  await s('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.scale, mobile: !DESK });
  if (!DESK) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url: `http://127.0.0.1:${port}/?cap=1&arm=tapfirst:on${FLAG('extra', '')}` });
  const up = '!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug && !!window.__carnivalScene._fire && !!window.__carnivalScene._fire.host';
  await waitFor(() => ev(up), 180000, 'the carnival scene');
  await sleep(6000);
  await waitFor(() => ev(up), 60000, 'the carnival scene');
  await ev(INPAGE); await ev('window.__cap.instrument()');
  await ev(`(() => { const c = window.__carnivalScene; const was = c._director.update.bind(c._director); c._director.update = (ms, q) => ({ ...was(0, q), spawns: [], startBoss: false }); if (c._extras) c._extras.update = () => {}; })()`);
  await ev('window.__cap.step(60)');
  console.log('painted', await ev(`['fx_splat','fx_splat_core','fx_spark','fx_mark'].map((k) => k + ':' + window.__carnivalScene.textures.exists(k)).join(' ')`));
  const dir = mkdtempSync(join(tmpdir(), 'exits-'));
  const rows = [];
  for (const id of IDS) {
    const from = await ev(`(async () => {
      const c = window.__carnivalScene; const w = window.__cap; const b = c._field.bounds;
      const clear = () => { for (const q of c._field.list) if (!q.isBoss && q !== window.__exitT) { q.image.setVisible(false); q.alive = false; } };
      window.__exitT = null; clear(); w.step(90);
      const at = { x: (b.left + b.right) / 2 - 60, y: b.top + (b.bottom - b.top) * 0.62 };
      const t = c._field.spawn(${JSON.stringify(id)}, { speedScale: 1, hpScale: 1, at });
      if (!t) return null;
      window.__exitT = t;
      w.step(14); clear();
      // Its still is taken from its model once it has stood on the stage.
      for (let i = 0; i < 60 && window.__stills && (i < 3 || window.__stills.queue().length > 0 || window.__stills.kept().length === 0); i++) { await new Promise((r) => setTimeout(r, 60)); w.step(1); }
      await new Promise((r) => setTimeout(r, 400));
      t.m.x = t.m.cx = b.left + (b.right - b.left) * 0.42;
      for (let i = 0; i < 4; i++) { await new Promise((r) => setTimeout(r, 120)); w.step(1); }
      return { x: t.x, y: t.y, alive: t.alive, css: w.sc(t.x, t.y) };
    })()`);
    if (!from) { console.log(id, 'no such creature'); continue; }
    const hit = await ev(`(() => { const c = window.__carnivalScene, t = window.__exitT, fx = c._fx;
      t.hp = 1; t.shield = 0; fx.blow.exits.force = ${GLASS ? "'glass'" : "'class'"};
      const px = t.x - t.size * 0.05, py = t.y + t.size * 0.3;
      fx.water.burst(px, py, -1.3, 0, 0x4db3e5, 1, t);
      c._hits.hitTarget(t, t.hitRadius * 0.5, px, py, 0.35, -1, false);
      return { state: t.state, log: fx.blow.exits.log.at(-1) ?? null }; })()`);
    const files = []; let done = 0;
    const seen = [];
    for (const f of AT) {
      const n = f + 1 - done; done = f + 1;
      seen.push(await ev(`(() => { window.__cap.step(${n}); const t = window.__exitT, i = t.image; return t.alive && i.active && i.visible ? [Math.round(i.x), Math.round(i.y), +i.alpha.toFixed(2)] : null; })()`));
      const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: P.w, height: P.h, scale: DESK ? 0.5 : 1 } });
      const file = join(dir, `${id}_${f}.jpg`); writeFileSync(file, Buffer.from(r.data, 'base64')); files.push({ f, file });
    }
    console.log(id, JSON.stringify({ from: { x: Math.round(from.x), y: Math.round(from.y) }, ...hit, seen }));
    rows.push({ id, files, css: from.css });
    await ev('window.__cap.step(100)');
  }
  writeFileSync(join(dir, 'rows.json'), JSON.stringify({ rows, w: P.w, h: P.h, desk: DESK, glass: GLASS }));
  spawnSync('python3', ['-c', `
import json, sys
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1])); rows = d['rows']; g = d['glass']
cells = []
for r in rows:
    line = []
    for f in r['files']:
        im = Image.open(f['file']).convert('RGB'); k = im.width / d['w']
        if g: box = (0, 0, im.width, int(im.height * (1 if d['desk'] else 0.75)))
        else:
            hw, up, dn = 150, 210, 110
            x = min(max(r['css']['x'], hw), d['w'] - hw); y = min(max(r['css']['y'], up), d['h'] - dn)
            box = tuple(int(v * k) for v in (x - hw, y - up, x + hw, y + dn))
        c = im.crop(box); w = 190; c = c.resize((w, int(c.height * w / c.width)))
        ImageDraw.Draw(c).text((4, 4), f"{r['id']} {round((f['f'] + 1) * 16.7)}ms", fill=(255, 255, 255), stroke_width=2, stroke_fill=(20, 20, 40)); line.append(c)
    cells.append(line)
W = max(sum(c.width for c in l) for l in cells); H = sum(l[0].height for l in cells)
o = Image.new('RGB', (W, H)); y = 0
for l in cells:
    x = 0
    for c in l: o.paste(c, (x, y)); x += c.width
    y += l[0].height
o.save(sys.argv[2], quality=84)
`, join(dir, 'rows.json'), OUT], { stdio: 'inherit' });
  console.log('errors', JSON.stringify(errors)); console.log(OUT);
});
process.exit(0);

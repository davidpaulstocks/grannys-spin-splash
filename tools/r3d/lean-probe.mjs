/**
 * What a frame costs a graphics chip (docs/LEAN3D_2026-12-30.md). Headless Chrome over the DevTools protocol on a built site.
 *
 *   node tools/r3d/lean-probe.mjs --dir <built site> --tag <name> --query "&tier=mid" --mode count|over|fps|cost [--gl swiftshader|metal]
 *        [--dpr 2.75] [--cpu 4] [--from 14] [--to 24] [--shots 12,18] [--w 390 --h 844] [--free 1]
 *
 * count  draw calls, triangles, target and program changes, uploads a frame, for each WebGL canvas.
 * over   every fragment shader's colour is replaced by one step of light, added up: the mean is how many times each pixel is drawn
 *        (what the depth test rejects is not counted, what is drawn fully see-through is).
 * fps    animation frames a second between `from` and `to` seconds of play; `--free 1` takes the display's cap off.
 * cost   one moment (at `from` s) is held and drawn 60 times over, the chip made to finish each time: the fastest and the middle ms of the
 *        2D, the stage, the launcher and (lean) the plate. Another program's load only ever makes a time longer, so the fastest is the steady one.
 * Writes <out>/<tag>.json and .jpg. One Chrome at a time (.claude/chrome.lock); `--nolock` for counts, which another Chrome does not disturb.
 */
import { spawn, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const DIR = resolve(flag('dir', join(root, 'dist')));
const TAG = flag('tag', 'run');
/** Turns the phone at this many seconds. */
const TURN = Number(flag('turn', 0));
let turned = false;
const MODE = flag('mode', 'count');
const OUT = resolve(flag('out', join(root, 'reports')));
const GL = flag('gl', 'swiftshader');
const W = Number(flag('w', 390)), H = Number(flag('h', 844)), DPR = Number(flag('dpr', 2.75)), CPU = Number(flag('cpu', 1));
const FROM = Number(flag('from', 14)), TO = Number(flag('to', 24));
const SHOTS = flag('shots', '').split(',').filter(Boolean).map(Number);
const EVAL = flag('eval', '');
const PORT = Number(flag('port', 5763));
const DESK = flag('desk', '') === '1';
const lock = join(dirname(execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: root }).toString().trim()), '.claude', 'chrome.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let chrome = null, locked = false;
const cleanup = () => {
  if (chrome) { try { process.kill(-chrome.pid, 'SIGKILL'); } catch { /* gone */ } chrome = null; }
  if (locked) { try { rmSync(lock); } catch { /* gone */ } locked = false; }
};
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

/** In the page: every WebGL canvas counted, or drawn as light that adds up. */
const PROBE = `(() => {
  const OVER = ${MODE === 'over'};
  const all = window.__gpu = { ctx: [], frames: 0, on: false, calls: 0 };
  const lf = window.__lf = { ts: [] };
  const tick = (t) => { lf.ts.push(t); if (all.on) all.frames++; for (const c of all.ctx) c.endFrame(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, attrs) {
    if (${MODE === 'fps' || MODE === 'cost'} || !/webgl/.test(kind)) return get.call(this, kind, attrs);
    const gl = get.call(this, kind, OVER ? { ...attrs, preserveDrawingBuffer: true, antialias: false } : attrs);
    if (!gl || gl.__wrapped) return gl;
    gl.__wrapped = true;
    const c = { kind, attrs: gl.getContextAttributes(), canvas: this, n: {}, over: {}, target: null, dirty: {} };
    all.ctx.push(c);
    const add = (k, v = 1) => { if (all.on) c.n[k] = (c.n[k] || 0) + v; };
    const wrap = (name, f) => { const was = gl[name]; if (!was) return; gl[name] = function (...a) { const r = f(a, was.bind(gl)); return r === undefined ? was.apply(gl, a) : r === null ? undefined : r; }; };
    const read = (label) => {
      if (!c.dirty[label]) return;
      const vp = label === 'canvas' ? [gl.drawingBufferWidth, gl.drawingBufferHeight] : c.vp;
      const [w, h] = vp; if (!w || !h) return;
      const px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let s = 0; for (let i = 0; i < px.length; i += 4) s += px[i];
      const o = c.over[label] = c.over[label] || { sum: 0, px: w * h, n: 0 };
      o.sum += s / 4 / (w * h); o.n++; o.px = w * h; c.dirty[label] = false;
    };
    c.endFrame = () => { if (OVER && all.on && !c.target) read('canvas'); };
    c.vp = [0, 0];
    const drew = (tris, inst) => { add('draws'); add('tris', tris * inst); add(c.target ? 'drawsTarget' : 'drawsCanvas'); c.dirty[c.target ? 'target' : 'canvas'] = true; };
    wrap('viewport', (a) => { c.vp = [a[2], a[3]]; });
    wrap('drawElements', (a) => drew(a[1] / 3, 1));
    wrap('drawArrays', (a) => drew(a[2] / 3, 1));
    wrap('drawElementsInstanced', (a) => drew(a[1] / 3, a[4]));
    wrap('drawArraysInstanced', (a) => drew(a[2] / 3, a[3]));
    wrap('drawRangeElements', (a) => drew(a[3] / 3, 1));
    wrap('useProgram', () => { add('programs'); });
    wrap('blitFramebuffer', () => { add('blits'); });
    wrap('readPixels', () => { if (!OVER) add('readPixels'); });
    wrap('getError', () => { add('getError'); });
    wrap('bindFramebuffer', (a) => { const next = a[1]; if (OVER && all.on && c.target && next !== c.target) read('target'); if (next !== c.target) add('targets'); c.target = next; });
    const live = c.live = new Map(); let bound = null, unit = 0; const units = {};
    wrap('activeTexture', (a) => { unit = a[0]; });
    wrap('bindTexture', (a) => { if (a[0] === gl.TEXTURE_2D) units[unit] = a[1]; });
    wrap('deleteTexture', (a) => { live.delete(a[0]); });
    const keep = (a) => { const t = units[unit]; if (t && a[1] === 0) { const s = a[a.length - 1]; const w = typeof a[3] === 'number' && a.length >= 9 ? a[3] : s?.width || 0, h = typeof a[3] === 'number' && a.length >= 9 ? a[4] : s?.height || 0; live.set(t, [w, h]); } };
    const size = (a) => { const s = a[a.length - 1]; if (typeof a[3] === 'number' && a.length >= 9) return a[3] * a[4] * 4; return s && s.width ? s.width * s.height * 4 : 0; };
    wrap('texImage2D', (a) => { add('texUploads'); add('texBytes', size(a)); keep(a); });
    wrap('texSubImage2D', (a) => { add('texUploads'); add('texBytes', size(a)); });
    wrap('bufferData', (a) => { add('bufBytes', typeof a[1] === 'number' ? 0 : a[1].byteLength); });
    wrap('bufferSubData', (a) => { add('bufBytes', a[2].byteLength || 0); });
    if (OVER) {
      wrap('shaderSource', (a, was) => {
        if (gl.getShaderParameter(a[0], gl.SHADER_TYPE) === gl.FRAGMENT_SHADER) {
          let s = a[1].replace(/void\\s+main\\s*\\(\\s*(void)?\\s*\\)/, 'void r3dWas()');
          const out = /pc_fragColor/.test(s) ? 'pc_fragColor' : /out\\s+(?:highp |mediump )?vec4\\s+(\\w+)/.exec(s)?.[1] || 'gl_FragColor';
          s += '\\nvoid main() { r3dWas(); ' + out + ' = ' + out + ' * 0.00001 + vec4(4.0 / 255.0); }\\n';
          was(a[0], s); return null;
        }
      });
      const one = () => { gl.__bf(gl.ONE, gl.ONE); gl.__be(gl.FUNC_ADD); };
      gl.__bf = gl.blendFunc.bind(gl); gl.__be = gl.blendEquation.bind(gl);
      for (const k of ['blendFunc', 'blendFuncSeparate', 'blendEquation', 'blendEquationSeparate']) gl[k] = () => one();
      wrap('disable', (a) => (a[0] === gl.BLEND ? null : undefined));
      wrap('clearColor', (a, was) => { was(0, 0, 0, 0); return null; });
      gl.enable(gl.BLEND); one();
    }
    return gl;
  };
  window.__gpuReport = () => all.ctx.filter((c) => c.canvas.isConnected).map((c) => {
    const r = c.canvas.getBoundingClientRect(); const s = getComputedStyle(c.canvas);
    const n = {}; for (const [k, v] of Object.entries(c.n)) n[k] = +(v / Math.max(1, all.frames)).toFixed(2);
    const over = {}; for (const [k, o] of Object.entries(c.over)) over[k] = { layers: +(o.sum / o.n).toFixed(2), px: o.px, perFrame: +(o.n / Math.max(1, all.frames)).toFixed(2) };
    return { kind: c.kind, z: s.zIndex, shown: s.display !== 'none' && s.visibility !== 'hidden', size: [c.canvas.width, c.canvas.height], css: [Math.round(r.width), Math.round(r.height)], alpha: c.attrs.alpha, antialias: c.attrs.antialias, depth: c.attrs.depth, textures: c.live.size, texMB: +([...c.live.values()].reduce((s, [w, h]) => s + w * h * 4, 0) / 1e6).toFixed(1), biggest: [...c.live.values()].sort((a, b) => b[0] * b[1] - a[0] * a[1]).slice(0, 8).map((x) => x.join('x')).join(' '), n, over };
  });
})()`;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const site = () => createServer((q, r) => {
  const p = join(DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  const f = existsSync(p) && statSync(p).isDirectory() ? join(p, 'index.html') : p;
  if (!f.startsWith(DIR) || !existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  r.end(readFileSync(f));
});

/** In the page: what each part of one held frame takes, ms. */
const COST = `(() => {
  const scene = window.__carnivalScene, game = scene.game, r = game.renderer, d = window.__diorama && window.__diorama._layer, l = window.__r3d && window.__r3d._layer;
  const px = new Uint8Array(4);
  const done = (gl) => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const time = (f, gl, n = 60) => { const ts = []; for (let i = 0; i < n; i++) { const t = performance.now(); f(); done(gl); ts.push(performance.now() - t); } ts.sort((a, b) => a - b); return { min: +ts[0].toFixed(2), median: +ts[n >> 1].toFixed(2) }; };
  const phaser = () => { r.preRender(); game.scene.render(r); r.postRender(); };
  const age = window.__diorama ? window.__diorama._ageS : 0;
  if (d && d._lean) {
    const s = d._lean, under = s.under, over = s.over, out = {};
    out.frame = time(phaser, r.gl); s.under = s.over = null; out.game2d = time(phaser, r.gl); s.under = under; s.over = over;
    out.plate = time(() => { d._plate.stale(); d._plate.step(d.camera, d._eye, age * 1000); }, r.gl); return out;
  }
  const out = { game2d: time(phaser, r.gl) };
  if (d) out.stage = time(() => d.render(age), d._gl.getContext());
  if (l) out.launcher = time(() => l.render(), l._gl.getContext());
  out.frame = { min: +Object.values(out).reduce((a, x) => a + x.min, 0).toFixed(2), median: +Object.values(out).reduce((a, x) => a + x.median, 0).toFixed(2) };
  return out;
})()`;

async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const waits = new Map(); const hs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); const w = waits.get(d.id); if (d.id && w) { waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); } else hs.forEach((h) => h(d)); };
  return { send: (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; waits.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); }), on: (h) => hs.push(h) };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  if (!argv.includes('--nolock')) for (let i = 0; existsSync(lock); i++) { if (i === 0) console.error('waiting for ' + lock); if (i > 1200) throw new Error('chrome.lock held'); await sleep(1000); }
  if (!argv.includes('--nolock')) { writeFileSync(lock, `lean-probe pid ${process.pid}\n`, { flag: 'wx' }); locked = true; }
  const srv = site(); await new Promise((r) => srv.listen(PORT, '127.0.0.1', r));
  const tmp = mkdtempSync(join(tmpdir(), 'lean-'));
  const gl = GL === 'metal' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const free = flag('free', '') ? ['--disable-frame-rate-limit', '--disable-gpu-vsync'] : [];
  chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${PORT + 1000}`, `--user-data-dir=${join(tmp, 'p')}`, ...gl, ...free, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
  let ver = null;
  for (let i = 0; i < 100 && !ver; i++) { await sleep(200); ver = await fetch(`http://127.0.0.1:${PORT + 1000}/json/version`).then((r) => r.json()).catch(() => null); }
  const b = await connect(ver.webSocketDebuggerUrl);
  const { targetId } = await b.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => b.send(m, q, sessionId);
  const errors = [];
  b.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300));
    if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) errors.push(d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
    if (d.method === 'Log.entryAdded' && /error|warning/.test(d.params.entry.level)) errors.push((d.params.entry.text + ' ' + (d.params.entry.url ?? '')).slice(0, 300));
  });
  const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'eval'); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable'); await s('Log.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: !DESK });
  if (!DESK) {
    await s('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-A125F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' });
    await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  }
  await s('Page.addScriptToEvaluateOnNewDocument', { source: PROBE });
  await s('Emulation.setCPUThrottlingRate', { rate: CPU });
  const url = `http://127.0.0.1:${PORT}/?verb=carnival&arm=world3d:on&r3d=1&diorama=1&creatures3d=1${flag('query', '')}`;
  await s('Page.navigate', { url });
  const t0 = Date.now(); const at = () => (Date.now() - t0) / 1000;
  let up = null, on = false, a0 = 0, evd = false; const shots = [...SHOTS];
  // Times count from the scene's first moment, so a slow load does not eat the window.
  const age = () => (up === null ? -1 : at() - up);
  const touch = (type, x, y) => (DESK ? s('Input.dispatchMouseEvent', { type: { touchStart: 'mousePressed', touchMove: 'mouseMoved', touchEnd: 'mouseReleased' }[type], x, y, button: 'left', clickCount: 1 }) : s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] }));
  let pulls = 0;
  while (age() < TO && at() < 150) {
    if (up === null) { if (await ev('!!(window.__carnivalScene && window.__carnivalScene.sys.isActive())').catch(() => false)) up = at(); await sleep(100); continue; }
    if (TURN && !turned && age() > TURN) {
      turned = true;
      await s('Emulation.setDeviceMetricsOverride', { width: H, height: W, deviceScaleFactor: DPR, mobile: !DESK });
    }
    if (EVAL && !evd && age() > Number(flag('evalat', 5))) { evd = true; console.error('eval', await ev(EVAL).catch(String)); }
    if (!on && age() >= FROM) { on = true; await ev('window.__gpu.on = true'); a0 = await ev('window.__lf.ts.length'); }
    if (shots.length && age() >= shots[0]) { const n = shots.shift(); const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(join(OUT, `${TAG}-${n}s.jpg`), Buffer.from(r.data, 'base64')); }
    const px = W * 0.5 + (((pulls * 37) % 13) - 6) * 14, py = H * 0.82 + 95;
    await touch('touchStart', W * 0.5, H * 0.82);
    for (let i = 1; i <= 4; i++) { await touch('touchMove', W * 0.5 + ((px - W * 0.5) * i) / 4, H * 0.82 + ((py - H * 0.82) * i) / 4); await sleep(30); }
    await touch('touchEnd', px, py); pulls++;
    await sleep(700);
  }
  const cost = MODE === 'cost' ? await ev(COST) : null;
  const res = await ev(`(() => { const t = window.__lf.ts.slice(${a0}); const g = t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b); const at = (q) => +(g[Math.min(g.length - 1, Math.floor(g.length * q))] || 0).toFixed(1);
    return { fps: +(g.length * 1000 / (t[t.length - 1] - t[0])).toFixed(2), medianMs: at(.5), p95Ms: at(.95), canvases: window.__gpuReport ? window.__gpuReport() : [], shownCanvases: [...document.querySelectorAll('canvas')].filter((c) => getComputedStyle(c).display !== 'none' && getComputedStyle(c).visibility !== 'hidden').map((c) => [c.width, c.height, getComputedStyle(c).zIndex]), tier: window.__tierWatch ? window.__tierWatch() : null, diorama: window.__dioramaPerf ? window.__dioramaPerf() : null, r3d: window.__r3dPerf ? window.__r3dPerf() : null }; })()`);
  const out = { tag: TAG, mode: MODE, gl: GL, url, view: [W, H, DPR], cpu: CPU, sceneAtS: up, pulls, cost, ...res, errors: [...new Set(errors)].filter((e) => !/GPU stall|sandboxed|vibrate|tcfapi|Handler scope/.test(e)).slice(0, 12) };
  writeFileSync(join(OUT, `${TAG}.json`), JSON.stringify(out, null, 1) + '\n');
  if (MODE === 'cost') console.log(TAG, out.tier?.tier, JSON.stringify(cost));
  else if (MODE === 'fps') console.log(TAG, JSON.stringify({ fps: out.fps, med: out.medianMs, p95: out.p95Ms, tier: out.tier?.tier, why: out.diorama?.why, canvases: out.shownCanvases, scene: up, errors: out.errors }));
  else { console.log(TAG, JSON.stringify({ fps: out.fps, tier: out.tier?.tier, why: out.diorama?.why, errors: out.errors })); for (const c of out.canvases) console.log('  ', JSON.stringify(c)); }
  await b.send('Browser.close').catch(() => undefined);
  srv.close(); cleanup(); await sleep(300); rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }); process.exit(0);
}
main().catch((e) => { console.error(e); cleanup(); process.exit(2); });

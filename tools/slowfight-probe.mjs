/**
 * Slow-phone probe (headless Chrome, takes .claude/chrome.lock): a first-ever launch as a weak Android phone.
 *   node tools/slowfight-probe.mjs <port> <tag> [--cpu 6] [--secs 30] [--kbps 0] [--q '&wheel=0'] [--boss 12] [--win 40] [--fall 10] [--play 1] [--shots 1] [--save json]
 * Needs a test-link build served on <port> (`VITE_TEST_LINKS=1 vite build`, `vite preview`). `ANGLE=swiftshader` stands in for a weak graphics chip.
 * Every drawn frame it notes what is on screen (loading picture, wheel, curtain, stage, 3D launcher, gear, tier, wave, boss) and prints the changes,
 * the time to the first wave, the looks a player saw, and the frame rate by part (waves, boss). `--boss n` starts the boss n s after the scene is up, `--fall n` owes the phone the painted look then.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, root, sleep } from './freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const port = Number(argv[0] ?? 5831); const tag = argv[1] ?? 'slowfight';
const cpu = Number(flag('cpu', 6)); const secs = Number(flag('secs', 30)); const kbps = Number(flag('kbps', 0));
const bossAt = Number(flag('boss', 0)) * 1000; const winAt = Number(flag('win', 0)) * 1000; const play = flag('play', '1') === '1'; const shots = flag('shots', '0') === '1';
const save = flag('save', ''); const fallAt = Number(flag('fall', 0)) * 1000; const url = `http://localhost:${port}/?slowprobe=1${flag('q', '')}`;
const INIT = `
Object.defineProperty(navigator,'deviceMemory',{get:()=>4});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});
${save ? `if(!sessionStorage.__seeded){sessionStorage.__seeded='1';for(const [k,v] of Object.entries(${save}))localStorage.setItem(k,JSON.stringify(v));}` : ''}
window.__log=[];window.__fr=[];window.__con=[];(()=>{let last='';let lt=performance.now();
const read=()=>{const l=document.getElementById('loading');const sc=window.__carnivalScene;const d=window.__diorama;const r=window.__r3d;const g=window.__slowGear?.();const lk=window.__lookLock?.();
const cur=document.getElementById('world-curtain');const wheel=sc?.game?.scene?.isActive('WheelLaunchScene')||false;
const st=d&&!d._over&&d._layer?(d._layer._lean?!!d._layer._lean.under:d._layer._canvas.style.visibility==='visible'):false;
let s={};try{s=sc?.debug?.().state()??{};}catch{}
const rigUp=!!r&&!r._over&&r._layer._on;
return {load:l&&!l.classList.contains('gone')?'up':l?'fading':'gone',wheel:+wheel,curtain:cur?cur.dataset.k??'0':'-',place:sc?._placeId,stage:+st,share:st?Math.round((d._shown??0)*10)/10:0,rig3d:+rigUp,worn:rigUp?+!!r._launcher?._model||0:0,phase:lk?.phase,gear:g?.gear,tier:window.__tierWatch?.().tier,mode:s.mode,dir:s.phase,wave:s.wave,boss:s.boss?s.boss.state:null,scale:sc?.game?.canvas?.width}};
const tick=(now)=>{const dt=now-lt;lt=now;let o;try{o=read();}catch(e){o={err:String(e).slice(0,80)};}
window.__fr.push([Math.round(now),Math.round(dt),o.boss?'boss':o.wheel?'wheel':o.dir||'-']);const k=JSON.stringify(o);if(k!==last){last=k;window.__log.push([Math.round(now),o]);}requestAnimationFrame(tick);};requestAnimationFrame(tick);
for(const n of ['log','info','warn','error']){const f=console[n].bind(console);console[n]=(...a)=>{window.__con.push(Math.round(performance.now())+' '+a.map(String).join(' ').slice(0,140));f(...a);};}})();`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: 414, height: 896 });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300)); });
  await s('Runtime.enable'); await s('Page.enable'); await s('Network.enable'); await s('Page.bringToFront');
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-A125F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', platform: 'Linux armv8l' });
  await s('Emulation.setDeviceMetricsOverride', { width: 414, height: 896, deviceScaleFactor: 2, mobile: true });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (kbps) await s('Network.emulateNetworkConditions', { offline: false, latency: 120, downloadThroughput: kbps * 1024, uploadThroughput: 200 * 1024 });
  await s('Page.addScriptToEvaluateOnNewDocument', { source: INIT });
  const ev = async (expression) => (await s('Runtime.evaluate', { expression, returnByValue: true })).result?.value;
  const t0 = Date.now(); let upAt = 0; let bossed = false; let won = false; let fell = false; let n = 0; const pics = [];
  await s('Page.navigate', { url });
  const tap = async () => {
    const at = await ev(`(()=>{const s=window.__carnivalScene;if(!s?._fire?.host||s.state.mode!=='play')return null;const h=s._boss?s._boss.weakNow():s._fire.host.hittables().find(h=>h.kind==='target');if(!h)return null;const r=s.game.canvas.getBoundingClientRect();const p=s.cameras.main.matrix.transformPoint(h.x,h.y,{x:0,y:0});return [r.left+p.x/s.scale.width*r.width,r.top+p.y/s.scale.height*r.height]})()`);
    if (!at) return;
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] }); await sleep(60);
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  while (Date.now() - t0 < secs * 1000) {
    const t = Date.now() - t0;
    if (!upAt && await ev(`(()=>{const l=document.getElementById('loading');return !!window.__carnivalScene&&(!l||l.classList.contains('gone'))})()`)) upAt = t;
    if (bossAt && upAt && !bossed && t - upAt > bossAt) { bossed = true; await ev('window.__carnivalScene.debug().startBoss()'); }
    if (winAt && !won && t > winAt) { won = true; await ev('window.__carnivalScene._endRound(true)'); }
    if (fallAt && upAt && !fell && t - upAt > fallAt) { fell = true; await ev('window.__paintFall(true)'); }
    if (play && upAt) await tap().catch(() => undefined);
    if (shots && n++ % 2 === 0) pics.push([t, (await s('Page.captureScreenshot', { format: 'jpeg', quality: 45, clip: { x: 0, y: 0, width: 414, height: 896, scale: 0.35 } })).data]);
    await sleep(shots ? 100 : 500);
  }
  const log = JSON.parse(await ev('JSON.stringify(window.__log)')); const fr = JSON.parse(await ev('JSON.stringify(window.__fr)')); const con = JSON.parse(await ev('JSON.stringify(window.__con)'));
  let prev = {};
  for (const [t, o] of log) { const ch = Object.entries(o).filter(([k, v]) => prev[k] !== v).map(([k, v]) => `${k}=${v}`); console.log(String(t).padStart(6), ch.join(' ')); prev = o; }
  // What a player saw: once the loading picture starts to go, with no wheel and no shut curtain over it.
  const seq = [];
  for (const [t, o] of log) { if (o.err || o.load === 'up' || o.wheel || o.curtain === '1' || !o.place || o.mode === 'results') continue; const look = `${o.place}:${o.stage && o.share >= 1 ? 'stage3d' : o.stage ? 'fading' : 'flat'}/${o.rig3d ? 'rig3d' : 'rig2d'}`; if (seq.at(-1)?.[1] !== look) seq.push([t, look]); }
  console.log('LOOKS', JSON.stringify(seq));
  const wave = log.find(([, o]) => o.load !== 'up' && !o.wheel && o.dir === 'waves' && o.wave >= 1);
  console.log('loading gone at', log.find(([, o]) => o.place && o.load !== 'up')?.[0], 'wave 1 in sight at', wave?.[0]);
  const by = {}; for (const [t, dt, part] of fr) { const b = (by[part] ??= { n: 0, ms: 0, sec: {} }); b.n++; b.ms += dt; const q = Math.floor(t / 2000) * 2; b.sec[q] = (b.sec[q] ?? 0) + 1; }
  for (const [k, b] of Object.entries(by)) console.log('fps', k, (b.n * 1000 / b.ms).toFixed(1), 'per 2 s:', Object.entries(b.sec).map(([q, c]) => `${q}:${(c / 2).toFixed(0)}`).join(' '));
  console.log('console', con.filter((c) => /light\]|gear|look|r3d|loop|context|fps-/i.test(c)).slice(0, 60).join('\n        ')); console.log('errors', errors);
  if (shots) {
    const cols = 10; const html = `<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;width:${cols * 148}px">${pics.map(([t, b]) => `<div style="color:#fff;font:10px monospace;width:144px;margin:2px"><img src="data:image/jpeg;base64,${b}" width="144"><br>${(t / 1000).toFixed(1)}s</div>`).join('')}</body>`;
    const { targetId: t2 } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId }); const { sessionId: s2 } = await browser.send('Target.attachToTarget', { targetId: t2, flatten: true });
    await browser.send('Emulation.setDeviceMetricsOverride', { width: cols * 148, height: Math.ceil(pics.length / cols) * 334, deviceScaleFactor: 1, mobile: false }, s2);
    await browser.send('Runtime.evaluate', { expression: `document.write(${JSON.stringify(html)})` }, s2); await sleep(1500);
    const out = await browser.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }, s2); writeFileSync(join(root, 'reports', `${tag}-sheet.jpg`), Buffer.from(out.data, 'base64'));
  }
});

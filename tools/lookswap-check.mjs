/**
 * Look-lock check (headless Chrome, takes .claude/chrome.lock): node tools/lookswap-check.mjs <port> <tag> <cpuRate> [lock=1|0] [netKBps] [seconds] [extra query, e.g. &tier=mid] [delayMs for every r3d file] [winAtSeconds: ends the round as a win then, to cross a world change]
 * Opens the Garden at 414x896 with the CPU slowed by <cpuRate> and a delayed network, samples the page every 150 ms for 10 s from the
 * navigation, and reports the look of every sample taken once the loading screen has gone (the stage and its fade, the loading screen,
 * the phase and gear). Saves a frame sheet to reports/. Needs a test-link build served on <port> (vite preview).
 */
import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { withBrowser, root, sleep } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5821);
const tag = process.argv[3] ?? 'lookswap';
const rate = Number(process.argv[4] ?? 4);
const lock = process.argv[5] ?? '1';
const kbps = Number(process.argv[6] ?? 600);
const secs = Number(process.argv[7] ?? 10);
const URL = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&looklock=${lock}${process.argv[8] ?? ''}`;
const PROBE = `(()=>{const l=document.getElementById('loading');const up=!!l&&!l.classList.contains('gone');
const d=window.__diorama;const stage=!!d&&!d._over&&!!d._layer;
const vis=stage?d._layer._canvas?.style.visibility:null;
const lk=window.__lookLock?window.__lookLock():null;const g=window.__slowGear?window.__slowGear():null;
const sc=window.__carnivalScene;
return JSON.stringify({coarse:matchMedia('(pointer: coarse)').matches,mt:navigator.maxTouchPoints,up,stage,vis,share:stage?d._shown:null,r3d:!!window.__r3d&&!window.__r3d._over,phase:lk&&lk.phase,deferred:lk&&lk.deferred,gear:g&&g.gear,pend:g&&g.pending,tier:window.__tierWatch?window.__tierWatch().tier:null,fps:window.__tierWatch?Math.round(window.__tierWatch().fps):null,scene:!!sc&&sc.sys.isActive(),mode:sc&&sc.state&&sc.state.mode})})()`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: 414, height: 896 });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 200)); });
  await s('Runtime.enable'); await s('Page.enable'); await s('Network.enable'); await s('Page.bringToFront');
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: 414, height: 896, deviceScaleFactor: 2, mobile: true });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Emulation.setCPUThrottlingRate', { rate });
  await s('Network.emulateNetworkConditions', { offline: false, latency: 120, downloadThroughput: kbps * 1024, uploadThroughput: 200 * 1024 });
  await s('Network.setCacheDisabled', { cacheDisabled: true });
  const delayMs = Number(process.argv[9] ?? 0);
  if (delayMs > 0) {
    // The 3D's own files (stage pictures, models, code) arrive late: the case of a slow phone.
    await s('Fetch.enable', { patterns: [{ urlPattern: '*r3d*' }, { urlPattern: '*Diorama*' }, { urlPattern: '*backstage*' }] });
    browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Fetch.requestPaused') setTimeout(() => s('Fetch.continueRequest', { requestId: d.params.requestId }).catch(() => undefined), delayMs); });
  }
  const t0 = Date.now();
  await s('Page.navigate', { url: URL });
  const samples = [];
  const shots = [];
  const winAt = Number(process.argv[10] ?? 0) * 1000;
  let won = false;
  while (Date.now() - t0 < secs * 1000) {
    const t = Date.now() - t0;
    if (winAt && !won && t > winAt) { won = true; await s('Runtime.evaluate', { expression: 'window.__carnivalScene._endRound(true)' }); }
    try {
      const r = await s('Runtime.evaluate', { expression: PROBE, returnByValue: true });
      const v = r.result?.value ? JSON.parse(r.result.value) : { err: true };
      samples.push({ t, ...v });
      if (samples.length % 2 === 0 || samples.length < 4) {
        const sh = await s('Page.captureScreenshot', { format: 'jpeg', quality: 40, clip: { x: 0, y: 0, width: 414, height: 896, scale: 0.35 } });
        shots.push({ t, b64: sh.data });
      }
    } catch { samples.push({ t, err: true }); }
    await sleep(150);
  }
  // The look of a sample (once the loading screen is gone): 3d (the stage is in, fully shown), 2d (no stage), mixed (a fade, or a stage over the paintings).
  const look = (x) => (x.up || x.err || !x.scene ? null : x.stage && x.vis === 'visible' && x.share >= 0.999 ? '3d' : !x.stage && !x.r3d ? '2d' : x.stage || x.r3d ? 'mixed' : '2d');
  const seq = [];
  for (const x of samples) { const l = look(x); if (l && seq[seq.length - 1]?.l !== l) seq.push({ l, t: x.t }); }
  const gone = samples.find((x) => !x.up && !x.err && x.scene)?.t ?? null;
  console.log(JSON.stringify({ tag, rate, lock, kbps, samples: samples.length, curtainGoneAtMs: gone, lookSequenceAfterCurtain: seq, coarse: samples.at(-1)?.coarse, finalPhase: samples.at(-1)?.phase, gear: samples.at(-1)?.gear, tier: samples.at(-1)?.tier, errors }));
  writeFileSync(join(root, 'reports', `${tag}-samples.json`), JSON.stringify(samples));
  // A frame sheet (a page that tiles the thumbnails), saved by the page itself.
  const html = `<html><body style="margin:0;background:#222;display:flex;flex-wrap:wrap;width:${Math.ceil(Math.sqrt(shots.length)) * 148}px">${shots.map((x) => `<div style="color:#fff;font:10px monospace;width:144px;margin:2px"><img src="data:image/jpeg;base64,${x.b64}" width="144"><br>${(x.t / 1000).toFixed(1)}s</div>`).join('')}</body></html>`;
  writeFileSync(join(root, 'reports', `${tag}-sheet.html`), html);
  const { targetId: t2 } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId: s2 } = await browser.send('Target.attachToTarget', { targetId: t2, flatten: true });
  await browser.send('Page.enable', {}, s2);
  await browser.send('Emulation.setDeviceMetricsOverride', { width: Math.ceil(Math.sqrt(shots.length)) * 148, height: Math.ceil(shots.length / Math.ceil(Math.sqrt(shots.length))) * 340, deviceScaleFactor: 1, mobile: false }, s2);
  await browser.send('Page.navigate', { url: 'file://' + join(root, 'reports', `${tag}-sheet.html`) }, s2);
  await sleep(1500);
  const out = await browser.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }, s2);
  writeFileSync(join(root, 'reports', `${tag}-sheet.jpg`), Buffer.from(out.data, 'base64'));
});

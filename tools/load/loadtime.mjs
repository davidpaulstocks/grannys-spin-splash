/** Load-time probe on an existing plain build: bytes and seconds to the first playable frame, under CPU and network throttles.
 *  node loadtime.mjs --port 5990 --net 4g|slow4g|wifi --cpu 4 --arm on|off --profile phone */
import { withBrowser, openPage, PROFILES, sleep } from './cdp.mjs';
const argv = process.argv.slice(2); const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5990)); const NET = flag('net', '4g'); const CPU = Number(flag('cpu', 4)); const ARM = flag('arm', 'on'); const PROF = flag('profile', 'phone'); const SEQ = argv.includes('--seq');
const nets = { wifi: null, '4g': { down: 9e6 / 8, up: 3e6 / 8, rtt: 60 }, slow4g: { down: 3e6 / 8, up: 1e6 / 8, rtt: 120 }, '3g': { down: 1.6e6 / 8, up: 750e3 / 8, rtt: 150 } };
await withBrowser('load', PORT, async (b) => {
  const p = PROFILES[PROF];
  // openPage navigates at once, so set throttles by opening about:blank first
  const { browserContextId } = await b.send('Target.createBrowserContext');
  const { targetId } = await b.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => b.send(m, q, sessionId);
  const reqs = new Map(); let bytes = 0; const big = [];
  b.on((d) => { if (d.sessionId !== sessionId) return; if (d.method === 'Network.requestWillBeSent') reqs.set(d.params.requestId, { url: d.params.request.url, t: d.params.timestamp }); if (d.method === 'Network.loadingFinished') { const r = reqs.get(d.params.requestId); if (r) { r.bytes = d.params.encodedDataLength; r.end = d.params.timestamp; bytes += r.bytes; } } });
  const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? null : r.result.value; };
  await s('Runtime.enable'); await s('Page.enable'); await s('Network.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Network.setBlockedURLs', { urls: ['*game-cdn.poki.com*'] });
  await s('Network.setCacheDisabled', { cacheDisabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (CPU) await s('Emulation.setCPUThrottlingRate', { rate: CPU });
  const n = nets[NET]; if (n) await s('Network.emulateNetworkConditions', { offline: false, latency: n.rtt, downloadThroughput: n.down, uploadThroughput: n.up });
  const stub = `(() => { const t0 = performance.now(); window.__ev = []; const push = (k, a) => window.__ev.push({ t: Math.round(performance.now() - t0), k, a });
    window.PokiSDK = { init: () => { push('init'); return Promise.resolve(); }, gameLoadingFinished: () => push('loadingFinished'), gameplayStart: () => push('gameplayStart'), gameplayStop: () => push('gameplayStop'), commercialBreak: () => Promise.resolve(), rewardedBreak: () => Promise.resolve(false), movePill: () => {}, measure: (c, w, a) => push('m', c + '/' + w + '/' + a) };
    ${ARM === 'off' ? "try { Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 }); } catch (e) {}" : ''}
    const obs = new MutationObserver(() => { const ls = document.querySelector('#loading, .loading, [data-loading]'); }); 
    window.__firstCanvas = null; const iv = setInterval(() => { if (!window.__firstCanvas && document.querySelector('canvas')) window.__firstCanvas = Math.round(performance.now() - t0); }, 50);
  })()`;
  await s('Page.addScriptToEvaluateOnNewDocument', { source: stub });
  const t0 = Date.now();
  await s('Page.navigate', { url: `http://localhost:${PORT}/` });
  let done = null; const marks = {};
  while (Date.now() - t0 < 90000) {
    await sleep(250);
    const evs = (await ev('window.__ev')) || [];
    for (const e of evs) { const k = e.k === 'm' ? e.a : e.k; if (marks[k] === undefined) marks[k] = e.t; }
    // the loading screen is an HTML layer: gone when its element is hidden or removed
    const ls = await ev(`(() => { const el = document.getElementById('loading'); if (!el) return 'none'; if (el.classList.contains('gone')) return 'hidden'; const cs = getComputedStyle(el); return cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05 ? 'hidden' : 'shown'; })()`);
    if (ls && ls !== 'shown' && marks.loadingScreenGone === undefined && marks.loadingFinished !== undefined) marks.loadingScreenGone = Date.now() - t0;
    if (marks['carnival/run/start'] !== undefined && marks.loadingScreenGone !== undefined) { if (!done) done = Date.now(); if (Date.now() - done > 4000) break; }
  }
  const fc = await ev('window.__firstCanvas');
  if (SEQ) { const t00 = Math.min(...[...reqs.values()].map((r) => r.t)); for (const r of [...reqs.values()].sort((a, c) => a.t - c.t)) console.log('SEQ', String(Math.round((r.t - t00) * 1000)).padStart(6), String(r.end ? Math.round((r.end - t00) * 1000) : '-').padStart(6), String(r.bytes ? Math.round(r.bytes / 1000) : 0).padStart(5) + 'KB', r.url.replace(/^https?:\/\/[^/]+\//, '').slice(0, 70)); }
  const list = [...reqs.values()].filter((r) => r.bytes).sort((a, c) => c.bytes - a.bytes);
  const byType = {}; for (const r of list) { const e = (r.url.split('?')[0].match(/\.([a-z0-9]+)$/) || [, 'other'])[1]; byType[e] = (byType[e] || 0) + r.bytes; }
  const before = (ms) => list.filter((r) => (r.t - list.reduce((m, q) => Math.min(m, q.t), 1e12)) * 1000 < ms);
  console.log(JSON.stringify({ net: NET, cpu: CPU, arm: ARM, firstCanvasMs: fc, marks: { init: marks.init, loadingFinished: marks.loadingFinished, runStart: marks['carnival/run/start'], world3d: marks['world3d/on/start'] ?? marks['r3d/off/auto'] ?? null, late: marks['r3d/late/start'] ?? null, loadingScreenGone: marks.loadingScreenGone }, requests: list.length, MB: +(bytes / 1e6).toFixed(2), byTypeKB: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, Math.round(v / 1e3)])), top: list.slice(0, 8).map((r) => r.url.split('/').slice(-2).join('/') + ' ' + Math.round(r.bytes / 1e3) + 'KB') }));
  await b.send('Target.closeTarget', { targetId });
});

/**
 * In a real page that says it is an iPhone: is the silent element made only after a press, is it silent, is it
 * paused through an ad's fade and a mute, and does the band's duck move? node tools/hitsound/live.mjs <port> [query]
 */
import { openPage, PROFILES, sleep, withBrowser } from '../freeaim/cdp.mjs';

const PORT = Number(process.argv[2] ?? 5792);
const QUERY = process.argv[3] ?? '';
await withBrowser('hitsound-live', PORT, async (browser) => {
  const url = `http://localhost:${PORT}/?verb=carnival${QUERY}`;
  const page = await openPage(browser, PROFILES.phone, url);
  await page.s('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1', platform: 'iPhone' });
  await page.s('Page.addScriptToEvaluateOnNewDocument', { source: `window.__els = new Set(); { const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__els.add(this); return p.call(this); }; }` });
  await page.s('Page.navigate', { url });
  for (let i = 0; i < 200 && !(await page.ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__audioForDebug').catch(() => false)); i++) await sleep(300);
  await sleep(1500);
  const els = () => page.ev(`[...window.__els].map((e) => ({ src: e.src.slice(0, 22), paused: e.paused, loop: e.loop }))`);
  console.log('before a press', await els());
  await page.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 207, y: 300 }] });
  await sleep(60);
  await page.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(700);
  console.log('after a press', await els());
  console.log('its loudest sample', await page.ev(`(async () => { const e = [...window.__els][0]; if (!e) return null; const c = new OfflineAudioContext(1, 1, 44100); const b = await c.decodeAudioData(await (await fetch(e.src)).arrayBuffer()); return Math.max(...b.getChannelData(0).map(Math.abs)); })()`));
  const bus = 'window.__audioForDebug.audioBus';
  for (const [name, call] of [['ad: fade out', 'fadeOut(100)'], ['ad over: fade in', 'fadeIn(300)'], ['mute', 'mute()'], ['unmute', 'unmute()']]) {
    await page.ev(`${bus}.${call}, 1`);
    await sleep(500);
    console.log(name, 'master', await page.ev(`+${bus}.master.gain.value.toFixed(3)`), await els());
  }
  console.log('duck', await page.ev(`(async () => {
    const b = ${bus}; const a = window.__carnivalScene.audio ?? window.__carnivalScene._audio;
    const r = [];
    const heard = a.splashOn('soft', 140, 200, 414);
    const t0 = performance.now();
    while (performance.now() - t0 < 600) { r.push([Math.round(performance.now() - t0), +(b._trims.get('band')?.gain.value ?? -1).toFixed(3)]); await new Promise((f) => setTimeout(f, 50)); }
    return { state: b.context.state, heard, r };
  })()`).then(JSON.stringify));
  console.log('page errors', page.errors);
  await page.close();
});

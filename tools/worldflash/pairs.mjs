/** Records every change of world through the real end-of-place moment (headless Chrome, takes .claude/chrome.lock).
 *  node tools/worldflash/pairs.mjs <port> <out dir> <from,from,...|all> [url-extra]   env CPU=4 PLAY=9000 AFTER=5500 W=390 H=844
 *  Per pair: <out>/<from>/NNN_ms.jpg and a line a frame of what was up (`log.json`). The clock starts at the win. */
import { join } from 'node:path';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { withBrowser, sleep, waitFor } from '../freeaim/cdp.mjs';

const [port, out, list, extra = ''] = [Number(process.argv[2] ?? 5893), process.argv[3], process.argv[4] ?? 'all', process.argv[5] ?? ''];
const ORDER = ['garden', 'kitchen', 'workshop', 'toyshop', 'funfair', 'disco', 'bowling', 'office', 'stadium'];
const froms = list === 'all' ? ORDER.slice(0, -1) : list.split(',');
const env = (k, d) => Number(process.env[k] ?? d);
const [w, h] = [env('W', 390), env('H', 844)];

const WATCH = `(async () => {
  // A built game has no such file: its stage's share is then not known, only what is on the screen.
  const flag = await import('/src/r3d/diorama/dioramaFlag.ts').catch(() => ({ stageShown: { share: NaN } }));
  window.__wf = { on: false, t0: 0, log: [] };
  const f = () => {
    requestAnimationFrame(f);
    const W = window.__wf, s = window.__carnivalScene; if (!W.on || !s) return;
    const c = document.getElementById('world-curtain');
    const back = s.children?.list.find((o) => o.texture && /_bg/.test(o.texture.key) && o.visible);
    W.log.push({ t: Math.round(performance.now() - W.t0), e: Date.now(), place: s._placeId, built: s._built, share: +flag.stageShown.share.toFixed(2), ready: flag.stageShown.bodies,
      curtain: c ? (c.dataset.k ?? getComputedStyle(c).opacity) : null, back: back ? back.texture.key + '@' + back.alpha.toFixed(2) + '/' + back.depth : null,
      world: s._freed?._p?.world ? +s._freed._p.world.alpha.toFixed(2) : 0, bodies: window.__rigged ? window.__rigged.shown() + window.__rigged.baked() : -1,
      cast: s._field?.list?.length ?? 0 });
  };
  f(); return true;
})()`;

await withBrowser('wfp', port, async (browser) => {
  for (const from of froms) {
    const dir = join(out, from);
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: w, height: h });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, q) => browser.send(m, q, sessionId);
    const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result?.value; };
    const frames = []; const said = [];
    browser.on((d) => {
      if (d.sessionId !== sessionId) return;
      if (d.method === 'Page.screencastFrame') { frames.push({ t: d.params.metadata.timestamp * 1000, data: d.params.data }); s('Page.screencastFrameAck', { sessionId: d.params.sessionId }).catch(() => {}); }
      if (d.method === 'Runtime.consoleAPICalled' && /error|warn/.test(d.params.type)) said.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
      if (d.method === 'Runtime.exceptionThrown') said.push('THROWN ' + (d.params.exceptionDetails.exception?.description ?? '').slice(0, 400));
    });
    await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
    await s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await s('Page.navigate', { url: `http://localhost:${port}/?verb=carnival&place=${from}${extra}` });
    await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene._built'), 180000, 'scene');
    await ev(WATCH);
    await s('Emulation.setCPUThrottlingRate', { rate: env('CPU', 4) });
    await sleep(env('PLAY', 9000));
    await s('Page.startScreencast', { format: 'jpeg', quality: 55, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
    const epoch = await ev(`(() => { const W = window.__wf; W.t0 = performance.now(); W.on = true; window.__carnivalScene._endRound(true); return Date.now(); })()`);
    await sleep(env('AFTER', 5500) + 2400);
    await s('Page.stopScreencast');
    const log = await ev('window.__wf.log');
    frames.filter((f) => f.t >= epoch - 50).forEach((f, i) => writeFileSync(join(dir, `${String(i).padStart(3, '0')}_${Math.max(0, Math.round(f.t - epoch))}.jpg`), Buffer.from(f.data, 'base64')));
    writeFileSync(join(dir, 'log.json'), JSON.stringify({ said, log }, null, 0));
    const next = log.find((r) => r.place !== from);
    const painted = log.filter((r) => (r.world > 0.02 || (r.place !== from && r.back && !r.back.includes('@0.00') && r.share < 0.98)) && !(Number(r.curtain) >= 0.98));
    const up = log.filter((r) => r.curtain !== null);
    const shown = log.find((r) => r.place !== from && r.share >= 0.98);
    console.log(JSON.stringify({ from, to: next?.place, restart: next?.t, stage: shown?.t, curtain: [up[0]?.t, up.at(-1)?.t], paintedMs: painted.length ? [painted[0].t, painted.at(-1).t, painted.length] : 0, frames: frames.length, said: said.slice(0, 4) }));
    await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
});

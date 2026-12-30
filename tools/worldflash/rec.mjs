/** World-change frame recorder (headless Chrome, takes .claude/chrome.lock): node tools/worldflash/rec.mjs <port> <tag> <from> <steps|load> [url-extra]
 * steps: how many worlds to advance from <from> (calls the scene's _advance). 'load': just records a first load of ?place=<from>. */
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { withBrowser, PROFILES, root, sleep, waitFor } from '../freeaim/cdp.mjs';

const [port, tag, from, steps, extra = ''] = [Number(process.argv[2] ?? 5881), process.argv[3] ?? 'wf', process.argv[4] ?? 'garden', process.argv[5] ?? '1', process.argv[6] ?? ''];
const out = join(root, 'reports', 'worldflash', tag);
mkdirSync(out, { recursive: true });
await withBrowser('wf-' + tag, port, async (browser) => {
  const p = { w: 390, h: 844, scale: 2, touch: true };
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r.result?.value; };
  const frames = [];
  let t0 = 0;
  browser.on((d) => {
    if (d.sessionId !== sessionId) return;
    if (d.method === 'Page.screencastFrame') {
      frames.push({ t: d.params.metadata.timestamp * 1000, data: d.params.data });
      s('Page.screencastFrameAck', { sessionId: d.params.sessionId });
    }
  });
  await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: true });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU ?? 4) });
  const url = `http://localhost:${port}/?verb=carnival&place=${from}${extra}`;
  const rec = () => s('Page.startScreencast', { format: 'jpeg', quality: 45, maxWidth: 390, maxHeight: 844, everyNthFrame: 1 });
  if (steps === 'load') await rec();
  await s('Page.navigate', { url });
  const sceneUp = () => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug');
  await waitFor(sceneUp, 180000, 'scene');
  if (steps === 'load') await sleep(6000);
  else {
    await sleep(8000);
    await rec();
    t0 = Date.now();
    for (let i = 0; i < Number(steps); i++) {
      await ev('window.__carnivalScene._advance()');
      await sleep(14000);
    }
  }
  await s('Page.stopScreencast');
  const base = frames[0]?.t ?? 0;
  const { PIL } = {};
  frames.forEach((f, i) => writeFileSync(join(out, `${String(i).padStart(3, '0')}_${Math.round(f.t - base)}.jpg`), Buffer.from(f.data, 'base64')));
  console.log('frames', frames.length, 'in', out);
  await browser.send('Target.closeTarget', { targetId });
});

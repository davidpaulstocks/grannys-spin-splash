/**
 * Frame capture of the Garden's first seconds (docs/GARDEN_SCARECROW_2026-12-30.md).
 *   node tools/scarecrow/frames.mjs [--port 5812] [--profile phone|desk] [--secs 8] [--tag t] [--extra "&bosslook=0"] [--fresh 1]
 * Navigates and screenshots as fast as CDP allows from the first paint (about every 100-200 ms), writing reports/scarecrow-<tag>-NNN.jpg
 * and a log of what the opening actor and 3D creature layer say at each frame; fresh=1 is a first-ever launch (empty save).
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, PROFILES, sleep, root } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5812)); const SECS = Number(flag('secs', 8)); const TAG = flag('tag', 'sc');
const P = PROFILES[flag('profile', 'phone')];
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${flag('extra', '')}`;
await withBrowser('scarecrow-' + TAG, PORT, async (b) => {
  const { browserContextId } = await b.send('Target.createBrowserContext');
  const { targetId } = await b.send('Target.createTarget', { url: 'about:blank', browserContextId, width: P.w, height: P.h });
  const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => b.send(m, q, sessionId);
  await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: Number(flag('scale', 1)), mobile: P.touch });
  if (P.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (flag('cpu', '')) await s('Emulation.setCPUThrottlingRate', { rate: Number(flag('cpu', 1)) });
  if (flag('kbps', '')) { await s('Network.enable'); await s('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: Number(flag('kbps', 0)) * 1024 / 8, uploadThroughput: 100000 }); }
  if (flag('glbdelay', '')) {
    // Holds the boss's model back (the CDP Fetch domain) so the first seconds are played before it arrives, as on a slow phone.
    await s('Fetch.enable', { patterns: [{ urlPattern: '*r3d/creatures/crow_bar.glb*' }] });
    b.on((d) => { if (d.sessionId === sessionId && d.method === 'Fetch.requestPaused') setTimeout(() => s('Fetch.continueRequest', { requestId: d.params.requestId }).catch(() => {}), Number(flag('glbdelay', 0))); });
  }
  await s('Page.navigate', { url });
  const probe = `(()=>{const sc=window.__carnivalScene; if(!sc) return null; const o=sc.children?sc.children.list.filter(c=>c.texture&&/crow_bar|villain|boss/i.test(c.texture.key)&&c.visible&&c.alpha>0).map(c=>c.texture.key+'@'+Math.round(c.x)+','+Math.round(c.y)+' a'+c.alpha.toFixed(2)):[]; const d=window.__diorama, c=d&&d._cast; const st=c?('3d shown'+c.shown+' laid'+c.laid+' batches['+[...c._stock.batches.keys()].length+'] boss3d='+c._stock.batches.has('crow_bar')+' in3d='+c._mine.filter(i=>/crow_bar/.test(i.texture.key)).map(i=>i.texture.key.replace('visitor_crow_bar_','')).join('/')):'(no cast)'; return o.join(' | ')+' || '+st;})()`;
  const t0 = Date.now(); const log = []; let i = 0;
  while (Date.now() - t0 < SECS * 1000) {
    const t = Date.now() - t0;
    if (flag('boss', '') && t > Number(flag('boss', 0)) && !globalThis.__b) { globalThis.__b = 1; await s('Runtime.evaluate', { expression: 'window.__carnivalScene.debug().startBoss()' }); }
    if (flag('hunt', '') && t > 2500 && i % 3 === 0) {
      try {
        const pt = (await s('Runtime.evaluate', { returnByValue: true, expression: `(()=>{const sc=window.__carnivalScene;const l=sc._fire.host.hittables().filter(h=>h.kind==='target'&&h.y>0);if(!l.length)return null;const h=l[0];const c=sc.cameras.main,r=sc.game.canvas.getBoundingClientRect(),w=c.worldView;return {x:r.left+(h.x-w.x)/w.width*r.width,y:r.top+(h.y-w.y)/w.height*r.height}})()` })).result.value;
        if (pt) { await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y }); await s('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 }); await s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 }); }
      } catch { /* no field yet */ }
    }
    let r; try { r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 60 }); } catch { await sleep(50); continue; }
    const name = `scarecrow-${TAG}-${String(i).padStart(3, '0')}.jpg`;
    writeFileSync(join(root, 'reports', name), Buffer.from(r.data, 'base64'));
    let p = null; try { p = (await s('Runtime.evaluate', { expression: probe, returnByValue: true })).result.value; } catch { /* loading */ }
    log.push(`${String(t).padStart(5)}ms #${i} ${p ?? '(no scene)'}`); i++;
  }
  console.log(log.join('\n'));
});

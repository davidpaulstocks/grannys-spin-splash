/**
 * Frames of every glass surface of the Carnival (docs/GLASS_UI_2026-12-30.md) in headless Chrome, sound off, driven by the debug hooks.
 *   node tools/glassui/shots.mjs --tag before|after [--sizes p390,p414,desk] [--place garden] [--extra "&glassui=0"] [--port 5821] [--only play,pause,boss,ko,win,band,gloat,almost,map] [--nolock]
 * Writes <out>/<tag>-<place>-<size>-<what>.jpg (default out: the system temp dir) and prints the errors.
 */
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sleep, waitFor, withBrowser } from '../combatfeel/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const SIZES = {
  p390: { w: 390, h: 844, scale: 2, touch: true },
  p414: { w: 414, h: 896, scale: 2, touch: true },
  desk: { w: 1280, h: 720, scale: 1, touch: false },
  land: { w: 844, h: 390, scale: 2, touch: true },
  small: { w: 640, h: 360, scale: 1, touch: false },
};
const TAG = flag('tag', 'after');
const PLACE = flag('place', 'garden');
const OUT = flag('out', join(tmpdir(), 'glassui'));
const PORT = flag('port', '');
const ONLY = flag('only', 'play,pause,boss,ko,win').split(',');
mkdirSync(OUT, { recursive: true });

async function open(browser, p, url, ready = '!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug') {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: p.w, height: p.h });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const errors = [];
  browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300)); });
  const ev = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await s('Runtime.enable'); await s('Page.enable'); await s('Page.bringToFront');
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Emulation.setDeviceMetricsOverride', { width: p.w, height: p.h, deviceScaleFactor: p.scale, mobile: p.touch });
  if (p.touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await s('Page.navigate', { url });
  await waitFor(() => ev(ready), 120000, 'the scene');
  const { writeFileSync } = await import('node:fs');
  const shot = async (what) => {
    const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    writeFileSync(join(OUT, `${TAG}-${PLACE}-${p.name}-${what}.jpg`), Buffer.from(r.data, 'base64'));
  };
  const close = async () => { await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId }); };
  return { s, ev, errors, shot, close };
}

const ESC = { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 };
await withBrowser('glassui', PORT || 0, async (b, port) => {
  for (const name of flag('sizes', 'p390,p414,desk').split(',')) {
    const p = { ...SIZES[name], name };
    const fresh = async (more = '') => {
      const pg = await open(b, p, `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&place=${PLACE}${flag('extra', '')}${more}`);
      await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
      await sleep(8000); // past the first-ever picture lesson
      return pg;
    };
    const run = async (what, body, more) => {
      if (!ONLY.includes(what)) return;
      const pg = await fresh(more);
      try { await body(pg); } catch (e) { console.log(name, what, 'FAILED', String(e).slice(0, 300)); }
      console.log(name, what, 'errors', JSON.stringify(pg.errors));
      await pg.close();
    };
    const S = 'window.__carnivalScene';
    await run('play', async (pg) => {
      await pg.shot('play1');
      await pg.ev(`${S}.state.gold += 3365; window.__levelDebug && window.__levelDebug.set(2, 1); ${S}._combo.chain = 12; 1`);
      await sleep(1500);
      await pg.ev(`${S}._combo.chain = 13; 1`);
      await sleep(120);
      await pg.shot('play2');
    });
    await run('pause', async (pg) => {
      await pg.s('Input.dispatchKeyEvent', { type: 'keyDown', ...ESC });
      await pg.s('Input.dispatchKeyEvent', { type: 'keyUp', ...ESC });
      await sleep(900);
      await pg.shot('pause');
    });
    // The Friends screen, opened from the pause card.
    await run('band', async (pg) => {
      await pg.ev(`${S}.scene.launch('PauseScene', { gameplayLive: false, sceneKey: 'CarnivalScene', menus: false, band: true }); ${S}.scene.pause(); 1`);
      await sleep(900);
      await pg.ev(`${S}.scene.get('PauseScene')._openBand(); 1`);
      await sleep(2500);
      await pg.shot('band');
    });
    // The villain outlasts Granny (the gloat) and the "Almost" beat.
    await run('gloat', async (pg) => {
      await pg.ev(`${S}.debug().startBoss(); 1`);
      await waitFor(() => pg.ev(`(${S}.debug().state().boss || {}).state === 'fight'`), 40000, 'the fight');
      await pg.ev(`${S}._boss._giveUp(); 1`);
      await sleep(1300);
      await pg.shot('gloat');
    });
    await run('almost', async (pg) => {
      await pg.ev(`${S}._results.show(1, 1); 1`);
      await sleep(900);
      await pg.shot('almost');
    });
    if (ONLY.includes('map')) {
      const pg = await open(b, p, `http://localhost:${port}/?map=1&unlock=all&dry=1${flag('extra', '')}`, "!!window.__gameForDebug && window.__gameForDebug.scene.isActive('MapScene')");
      await sleep(5000);
      // This link leaves the page's own loading picture up.
      await pg.ev("document.getElementById('loading')?.remove(); 1");
      await sleep(500);
      await pg.shot('map');
      console.log(name, 'map errors', JSON.stringify(pg.errors));
      await pg.close();
    }
    await run('boss', async (pg) => {
      await pg.ev(`${S}.state.gold += 12840; ${S}.debug().startBoss(); 1`);
      await waitFor(() => pg.ev(`(${S}.debug().state().boss || {}).state === 'fight'`), 40000, 'the fight');
      await sleep(600);
      await pg.shot('boss1');
      await pg.ev(`${S}.debug().hurtBoss(4); 1`);
      await sleep(700);
      await pg.shot('boss2');
    });
    await run('ko', async (pg) => {
      await pg.ev(`${S}.debug().startBoss(); 1`);
      await waitFor(() => pg.ev(`(${S}.debug().state().boss || {}).state === 'fight'`), 40000, 'the fight');
      await pg.ev('window.__jeopDebug.hit(); 1');
      await sleep(900);
      await pg.shot('hurt');
      await pg.ev('window.__jeopDebug.ko(); 1');
      await waitFor(() => pg.ev("window.__jeopDebug.state().ko === 'card'"), 15000, 'the card');
      await sleep(700);
      await pg.shot('ko');
    }, '&instant=0');
    await run('win', async (pg) => {
      // The boss's round fetches the next world's pictures, the map card's among them.
      await pg.ev(`${S}.state.gold += 5200; ${S}.debug().startBoss(); 1`);
      await waitFor(() => pg.ev(`${S}.textures.getTextureKeys().some((k) => k.startsWith('win_journey'))`), 30000, 'the map card').catch((e) => console.log(String(e)));
      await sleep(4000);
      await pg.ev(`${S}._endRound(true); 1`);
      for (const [i, ms] of [700, 350, 350, 350, 350, 350, 350].entries()) { await sleep(ms); await pg.shot('win' + (i + 1)); }
    });
  }
}, { noLock: argv.includes('--nolock') || undefined });

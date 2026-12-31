/** Which look (3D or painted) a world opens in, and how long it took, on a phone: node tools/lookprobe/look-probe.mjs --port 5401 --cases funfair,kitchen,toyshop>funfair --cpu 4 --net 4g --out DIR (env ANGLE=swiftshader for a software chip). A `a>b>c` case plays `a` and goes on to `b`, then `c` (each the journey's next).
 *  --fault lose (every WebGL context lost while the first world plays, as iOS does to a page in the background), lose3d (the 3D's own only), hide (the page is hidden for 9 s as the second world loads). */
import { appendFileSync, writeFileSync } from 'node:fs';
import { withBrowser, sleep } from '../freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? argv[i + 1] : d;
};
const PORT = Number(flag('port', 5401));
const OUT = flag('out', '.');
const CPU = Number(flag('cpu', 1));
const STAY = Number(flag('stay', 12));
const EXTRA = flag('extra', '');
const NET = { none: null, wifi: [30, 30], '4g': [9, 80], slow4g: [1.6, 150], '3g': [0.7, 300] }[
  flag('net', 'none')
];
const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const base = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1${EXTRA}`;
const FAULT = flag('fault', '');
/** Counts the WebGL contexts made and still held, can lose them, and can play a hidden page (no frames, timers run on). */
const PATCH = `(() => {
  const all = (window.__ctx = []); const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (k, ...a) { const c = get.call(this, k, ...a); if (c && /webgl/.test(k) && !all.some((x) => x.c === c)) all.push({ c, ext: c.getExtension('WEBGL_lose_context'), id: this.style.zIndex || (this.parentNode?.id ?? '') }); return c; };
  window.__live = () => all.length + ' made, ' + all.filter((x) => !x.c.isContextLost()).length + ' live';
  window.__lose = (own) => { const hit = all.filter((x) => !x.c.isContextLost() && (!own || !window.__carnivalScene.game.canvas.isSameNode(x.c.canvas))); hit.forEach((x) => x.ext.loseContext()); setTimeout(() => hit.forEach((x) => { try { x.ext.restoreContext(); } catch {} }), 400); return hit.length; };
  let hid = false; const raf = window.requestAnimationFrame.bind(window); let q = [];
  window.requestAnimationFrame = (f) => (hid ? (q.push(f), 0) : raf((t) => (hid ? q.push(f) : f(t))));
  Object.defineProperty(document, 'hidden', { get: () => hid }); Object.defineProperty(document, 'visibilityState', { get: () => (hid ? 'hidden' : 'visible') });
  window.__hide = (h) => { hid = h; document.dispatchEvent(new Event('visibilitychange')); if (!h) { const z = q; q = []; z.forEach((f) => raf(f)); } };
})()`;
const LOOK = `(() => { const L = window.__lookLock?.(); const s = window.__carnivalScene; return JSON.stringify({ t: Math.round(performance.now()), look: L?.phase, place: s?._placeId, mode: s?.debug && s.sys.isActive() ? s.debug().state().mode : null, fallen: window.__paintFall?.()?.fallen, tier: window.__tierWatch?.()?.tier, fps: Math.round(window.__gearWatch?.()?.fps ?? 0), curtain: !!document.getElementById('world-curtain'), rig: window.__rigged?.baked?.() }); })()`;

await withBrowser('look-probe', PORT, async (browser) => {
  for (const c of flag('cases', 'funfair').split(',')) {
    const [from, ...then] = c.split('>');
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    const { targetId } = await browser.send('Target.createTarget', {
      url: 'about:blank',
      browserContextId,
      width: 414,
      height: 896,
    });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, q) => browser.send(m, q, sessionId);
    const log = [];
    const t0 = Date.now();
    let bytes = 0;
    const say = (x) => log.push(`${((Date.now() - t0) / 1000).toFixed(1)} ${x}`);
    browser.on((d) => {
      if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.consoleAPICalled') {
        const t = d.params.args
          .map((a) => a.value ?? a.description ?? '')
          .join(' ')
          .slice(0, 260);
        if (!/PokiSDK|Phaser v/.test(t)) say(`[${d.params.type}] ${t}`);
      }
      if (d.method === 'Runtime.exceptionThrown')
        say(
          'THROWN ' +
            (
              d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text
            ).slice(0, 400),
        );
      if (d.method === 'Network.loadingFinished') bytes += d.params.encodedDataLength;
      if (d.method === 'Network.responseReceived' && d.params.response.status >= 400)
        say(`HTTP ${d.params.response.status} ${d.params.response.url}`);
    });
    const ev = async (e) =>
      (await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))
        .result?.value;
    const shot = async (n) =>
      writeFileSync(
        `${OUT}/${n}.jpg`,
        Buffer.from(
          (await s('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data,
          'base64',
        ),
      );
    for (const m of ['Runtime.enable', 'Page.enable', 'Network.enable', 'Page.bringToFront'])
      await s(m);
    await s('Emulation.setFocusEmulationEnabled', { enabled: true });
    await s('Emulation.setDeviceMetricsOverride', {
      width: 414,
      height: 896,
      deviceScaleFactor: 3,
      mobile: true,
    });
    await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await s('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone' });
    if (CPU > 1) await s('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (NET)
      await s('Network.emulateNetworkConditions', {
        offline: false,
        latency: NET[1],
        downloadThroughput: NET[0] * 125000,
        uploadThroughput: 125000,
      });
    await s('Page.addScriptToEvaluateOnNewDocument', { source: PATCH });
    await s('Page.navigate', { url: `${base}&place=${from}` });
    let last = '';
    const watch = async (place, sec, cap) => {
      for (let end = 0, a = Date.now(); Date.now() - a < cap * 1000; ) {
        const v = JSON.parse((await ev(LOOK).catch(() => null)) ?? '{}');
        const key = [v.look, v.place, v.mode, v.fallen, v.tier, v.curtain].join();
        if (key !== last) {
          last = key;
          say(`STATE ${JSON.stringify(v)} ${Math.round(bytes / 1024)} KB`);
        }
        if (!end && v.place === place && (v.look === 'stage' || v.look === 'painted'))
          end = Date.now() + sec * 1000;
        if (end && Date.now() > end) return v;
        await sleep(150);
      }
      say('CAP reached');
      return {};
    };
    const tag = c.replaceAll('>', '-');
    let v = await watch(from, STAY, 120);
    await shot(`${tag}-0`);
    if (FAULT.startsWith('lose')) {
      say(
        `--- lost ${await ev(`window.__lose(${FAULT === 'lose3d'})`)} contexts (${await ev('window.__live()')})`,
      );
      await sleep(1500);
      v = await watch(from, STAY, 60);
      await shot(`${tag}-lost`);
    }
    for (const [i, to] of then.entries()) {
      say(`--- on to ${to} (${await ev('window.__live()')})`);
      if (FAULT === 'hide' && i === 0) {
        await ev(
          `(() => { const s = window.__carnivalScene; s.events.once('create', () => setTimeout(() => { window.__hide(true); setTimeout(() => window.__hide(false), 9000); }, 30)); s._advance(); })()`,
        );
      } else await ev(`window.__carnivalScene._advance()`);
      v = await watch(to, STAY, 60);
      await shot(`${tag}-${i + 1}`);
    }
    say(await ev('window.__live()'));
    say(`END ${JSON.stringify(v)}`);
    console.log(`\n== ${c} cpu ${CPU} net ${flag('net', 'none')}\n` + log.join('\n'));
    appendFileSync(`${OUT}/log.txt`, `\n== ${c}\n` + log.join('\n'));
    await browser.send('Target.closeTarget', { targetId });
  }
});

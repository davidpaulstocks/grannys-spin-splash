/**
 * What a worn boss looks like, frame by frame (docs/BOSS_CLEAR_2026-12-30.md): hand-steps one place's boss fight at 390x844 in
 * headless Chrome with him nearly beaten, shoots a picture every so often, and lists every picture on screen by its texture key.
 *   node tools/bossclear/shots.mjs <place> <tag> [url-extra] [--hp=0.15] [--n=24] [--every=9] [--hit] [--list] [--desk] [--dazed: no stand, so he is worn at once] [--aim: half his throws come at Granny]
 * Writes reports/bossclear/<tag>-<place>/NN.jpg and list.json. Takes .claude/chrome.lock (tools/combatfeel/cdp.mjs).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, root, sleep, waitFor } from '../combatfeel/cdp.mjs';

const A = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const has = (n) => process.argv.includes('--' + n);
const num = (n, d) => { const a = process.argv.find((x) => x.startsWith('--' + n + '=')); return a ? Number(a.slice(n.length + 3)) : d; };
const [places = 'kitchen', tag = 'now', extra = ''] = A;
const N = num('n', 24), EVERY = num('every', 9), HP = num('hp', 0.15);
const desk = has('desk');
const P = desk ? { w: 1280, h: 720, scale: 1, touch: false } : { w: 390, h: 844, scale: 2, touch: true };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const INPAGE = `(() => {
  const S = () => window.__carnivalScene; let clock = 0, taken = false;
  const real = performance.now.bind(performance);
  window.__bc = {
    step(n) { const loop = S().game.loop;
      if (!taken) { loop.sleep(); clock = loop.time + 100; const d0 = Date.now() - clock, p0 = real() - clock; Date.now = () => Math.round(d0 + clock); performance.now = () => p0 + clock; taken = true; }
      for (let i = 0; i < n; i++) { clock += 16.6667; loop.step(clock); } return true; },
    boss() { const b = S()._boss; return b ? { state: b.state, hp: b.hp, max: b.maxHp, x: b.target.x, y: b.target.y, size: b.target.size, key: b.target.image.texture.key, vis: b.target.image.visible, missiles: b.missiles.filter(m => m.on).length, threats: b.missiles.filter(m => m.on && m.threat).length, real: b.missiles.filter(m => m.on && m.warn).map(m => ({ t: +m.t.toFixed(2), at: [Math.round(m.x), Math.round(m.y)], entry: m.flight.entry, to: m.flight.to, w: m.flight.warnS, d: m.flight.diveS })) } : null; },
    list() { const s = S(), out = []; const walk = (l, dx, dy) => { for (const o of l) { if (!o.visible || o.alpha < 0.06) continue; if (o.list) { walk(o.list, dx + o.x, dy + o.y); continue; } if (!o.texture) { if (o.text) out.push(['text:' + o.text, Math.round(o.x + dx), Math.round(o.y + dy), 0, 0, o.depth]); continue; } out.push([o.texture.key, Math.round(o.x + dx), Math.round(o.y + dy), Math.round(o.displayWidth), Math.round(o.displayHeight), o.depth, +o.alpha.toFixed(2), o.tintFill ? 'FILL' : '', '#' + (o.tintTopLeft >>> 0).toString(16)]); } }; walk(s.children.list, 0, 0); const v = s.cameras.main.worldView; return out.filter(o => o[1] > v.x - 40 && o[1] < v.right + 40 && o[2] > v.y - 40 && o[2] < v.bottom + 40); },
    tap(dx, dy) { const s = S(), b = s._boss, w = b.weakNow(), c = s.cameras.main, r = s.game.canvas.getBoundingClientRect(); const x = r.left + ((w.x + dx - c.worldView.x) * c.zoom / s.scale.width) * r.width, y = r.top + ((w.y + dy - c.worldView.y) * c.zoom / s.scale.height) * r.height; return this.touch(x, y); },
    touch(x, y) { const cv = S().game.canvas; const mk = () => new Touch({ identifier: 7, target: cv, clientX: x, clientY: y, pageX: x, pageY: y }); for (const t of ['touchstart', 'touchend']) { const l = t === 'touchend' ? [] : [mk()]; cv.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: l, targetTouches: l, changedTouches: [mk()] })); if (t === 'touchstart') this.step(4); } return true; },
  }; return true; })()`;

await withBrowser('bossclear', 0, async (browser, port) => {
  for (const place of places.split(',')) {
    const out = join(root, 'reports', 'bossclear', `${tag}-${place}`);
    mkdirSync(out, { recursive: true });
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: P.w, height: P.h });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, q) => browser.send(m, q, sessionId);
    const errors = [];
    browser.on((d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') errors.push((d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300)); });
    const ev = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    await s('Runtime.enable'); await s('Page.enable'); await s('Emulation.setFocusEmulationEnabled', { enabled: true });
    await s('Emulation.setDeviceMetricsOverride', { width: P.w, height: P.h, deviceScaleFactor: P.scale, mobile: P.touch });
    if (P.touch) { await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await s('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone' }); }
    await s('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { let a = ${num('seed', 1)}; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();` });
    await s('Page.navigate', { url: `http://127.0.0.1:${port}/?verb=carnival&place=${place}${extra}` });
    await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive() && !!window.__carnivalScene.debug && !!window.__carnivalScene._fire'), 180000, 'the carnival scene');
    await ev(INPAGE); await sleep(num('settle', 6000));
    const shot = async (n) => writeFileSync(join(out, n + '.jpg'), Buffer.from((await s('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
    await ev('__bc.step(30)');
    await ev('window.__carnivalScene.debug().startBoss(); true');
    let b = null;
    for (let i = 0; i < 260; i++) { await ev('__bc.step(6)'); await sleep(25); b = await ev('__bc.boss()'); if (b?.state === 'fight') break; }
    console.log(place, 'boss', JSON.stringify(b));
    await ev(`(() => { const b = window.__carnivalScene._boss; if (${has('dazed')}) { const c = b.dmg.pace.stand._clock; c._next = 99; c.left = 0; } if (${has('aim')}) { const P = b.pool, was = P.launch.bind(P); let n = 0; const c = window.__carnivalScene.cameras.main.worldView; P.launch = (f, z) => (n++ % 2 ? was(f, z) : was({ ...f, aimed: true, to: { x: c.centerX + ((n % 3) - 1) * 130, y: c.bottom - 330 }, entry: { x: f.entry.x * 0.3 + c.centerX * 0.7, y: f.entry.y } }, true)); } b.hp = b.maxHp * ${HP}; b.hit(b.weakNow().x, b.weakNow().y + 400, 0.01); return true; })()`);
    const lists = [];
    for (let i = 0; i < N; i++) {
      await ev(`__bc.step(${EVERY})`);
      if (has('hit') && i % 5 === 2) await ev(`__bc.tap(${(i % 3) * 50 - 50}, ${(i % 2) * 60}); true`);
      // Granny is kept whole and he is kept standing: this is a look, not a fight.
      await ev(`(() => { const s = window.__carnivalScene, b = s._boss; if (b && b.state === 'fight') { b.hp = Math.max(b.hp, b.maxHp * ${HP}); b._ms = Math.min(b._ms, 30000); } return true; })()`);
      const n = String(i).padStart(2, '0');
      await shot(n);
      lists.push({ n, boss: await ev('__bc.boss()'), list: has('list') ? await ev('__bc.list()') : undefined });
    }
    writeFileSync(join(out, 'list.json'), JSON.stringify(lists));
    console.log(place, 'errors', errors.length, errors.slice(0, 3), lists.map((l) => `${l.n}:${l.boss?.missiles}/${l.boss?.threats}`).join(' '));
    await browser.send('Target.closeTarget', { targetId }); await browser.send('Target.disposeBrowserContext', { browserContextId });
  }
});
process.exit(0);

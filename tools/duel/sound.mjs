/**
 * What a duel sounds like (package D6): a real fight in real time with touches on the gold thing and on him, the master output read after every beat, band and all, then
 * each of the duel's own sounds with the band silent. node tools/duel/sound.mjs [port]. For each: the highest peak, and the share of the sound's energy above 2 kHz and from 200 to 800 Hz.
 */
import { openPage, PROFILES, sleep, waitFor, withBrowser } from '../freeaim/cdp.mjs';
const port = process.argv[2] ?? '5971';
const LISTEN = `(async () => { const { audioBus } = await import('/src/audio/AudioBus.ts'); const seam = await import('/src/scenes/carnival/duel/duelSeam.ts'); await import('/src/scenes/carnival/duel/duelParts.ts');
  const ctx = audioBus.context; const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; audioBus.master.connect(an); const t = new Float32Array(2048), f = new Float32Array(1024);
  const w = window.__s = { state: ctx.state, top: 0, beats: {}, tap: null, async read(go, ms = 300) { go?.(); const t0 = performance.now(); let peak = 0, all = 0, hi = 0, mid = 0; while (performance.now() - t0 < ms) { an.getFloatTimeDomainData(t); for (const v of t) peak = Math.max(peak, Math.abs(v)); an.getFloatFrequencyData(f); f.forEach((d, i) => { const e = 10 ** (d / 10), hz = (i * ctx.sampleRate) / 2048; all += e; if (hz > 2000) hi += e; if (hz >= 200 && hz <= 800) mid += e; }); await new Promise((r) => setTimeout(r, 10)); } return { peak: +peak.toFixed(3), above2k: +(hi / all).toFixed(2), body: +(mid / all).toFixed(2) }; } };
  setInterval(() => { an.getFloatTimeDomainData(t); for (const v of t) w.top = Math.max(w.top, Math.abs(v)); }, 20);
  const own = seam.duelSeam.dressing; seam.duelSeam.dressing = (h, fight) => { const p = own?.(h, fight); return { update: (dt) => p?.update?.(dt), destroy: () => p?.destroy?.(), on: (e) => { p?.on?.(e);
    const n = e.type === 'returned' ? (e.perfect ? 'perfect return' : 'return') : e.type === 'hit' ? (e.open ? 'window hit' : 'shut hit') : ['struck', 'landed'].includes(e.type) ? e.type : e.type === 'shield' ? 'shield ' + e.change : null;
    if (n) void w.read().then((r) => (w.beats[n] ??= []).push(r)); } }; }; return ctx.state; })()`;
await withBrowser('duel-sound', Number(port), async (b) => {
  const pg = await openPage(b, PROFILES.phone, `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden`);
  const tap = async (x, y) => { await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await tap(200, 700); await sleep(4000);
  console.log('sound', await pg.ev(LISTEN));
  await pg.ev('window.__carnivalScene.debug().startBoss()');
  await waitFor(() => pg.ev('window.__carnivalScene._boss?.state === "fight"'), 60000, 'the fight');
  const t0 = Date.now(); let last = 0;
  while (Date.now() - t0 < 45000) {
    const p = await pg.ev(`(async () => { const s = window.__carnivalScene, b = s._boss, seam = window.__seam ??= await import('/src/scenes/carnival/duel/duelSeam.ts'), live = window.__live ??= await import('/src/scenes/carnival/duel/goldLive.ts'); if (b?.state !== 'fight') return null; const g = live.goldThing()?.spot(), o = seam.activeDuel()?.open, c = s.cameras.main, r = s.game.canvas.getBoundingClientRect(); const q = g ?? b.weakNow(), k = (c.zoom * r.width) / s.game.canvas.width; return { x: r.left + r.width / 2 + (q.x - c.midPoint.x) * k, y: r.top + r.height / 2 + (q.y - c.midPoint.y) * k, go: !!g || !!o }; })()`);
    if (!p) break;
    if (Date.now() - last > (p.go ? 350 : 1100)) { last = Date.now(); await tap(p.x, p.y); }
    await sleep(40);
  }
  const beats = await pg.ev('__s.beats');
  for (const [n, l] of Object.entries(beats)) console.log(n.padEnd(16), `x${l.length}`, 'peak', Math.max(...l.map((r) => r.peak)), JSON.stringify(l[0]));
  console.log('highest peak of the whole fight', await pg.ev('__s.top'));
  await pg.ev(`(async () => { (await import('/src/audio/AudioOrchestra.ts')).audioOrchestra.stop?.(); window.__a = await import('/src/scenes/carnival/duel/returnAudio.ts'); window.__t = await import('/src/audio/hits/hitSounds.ts').catch(() => ({})); window.__carnivalScene.scene.pause(); })()`);
  await sleep(6000);
  for (const c of ['playReturn(500,false)', 'playReturn(500,true)', 'playBonk(500)', 'playWindowThump(500,true)', 'playWindowThump(500,false)', 'playShieldClang(500,false)', 'playShieldClang(500,true)']) { console.log(c.padEnd(28), JSON.stringify(await pg.ev(`__s.read(() => __a.${c}, 260)`))); await sleep(700); }
  console.log('silence', JSON.stringify(await pg.ev('__s.read(null, 200)')), 'errors', pg.errors.slice(0, 4));
  await pg.close();
});

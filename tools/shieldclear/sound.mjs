/** How loud and how high a block and a hit sound: the master output read for 300 ms after each, music and all. node tools/shieldclear/sound.mjs [--port 5923] */
import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
await withBrowser('blocksound', 5923, async (b) => {
  const pg = await openPage(b, PROFILES.phone, 'http://localhost:5923/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden');
  await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 700 }] }); await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(4000);
  await pg.ev('window.__carnivalScene.debug().startBoss()');
  await waitFor(() => pg.ev('window.__carnivalScene._boss?.state === "fight"'), 30000, 'fight');
  console.log(JSON.stringify(await pg.ev(`(async () => {
    const { audioBus } = await import('/src/audio/AudioBus.ts');
    const ctx = audioBus.context; if (!ctx || ctx.state !== 'running') return 'no sound: ' + ctx?.state;
    const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; audioBus.master.connect(an);
    const read = async (go) => { go?.(); const t0 = performance.now(); let peak = 0, sq = 0, n = 0; const low = [], high = []; const t = new Float32Array(2048), f = new Float32Array(1024);
      while (performance.now() - t0 < 300) { an.getFloatTimeDomainData(t); for (const v of t) { peak = Math.max(peak, Math.abs(v)); sq += v * v; n++; } an.getFloatFrequencyData(f); let l = 0, h = 0; f.forEach((d, i) => { const e = 10 ** (d / 10), hz = i * ctx.sampleRate / 2048; if (hz < 300) l += e; else if (hz > 750) h += e; }); low.push(l); high.push(h); await new Promise((r) => setTimeout(r, 12)); }
      const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length; return { peak: +peak.toFixed(3), rms: +Math.sqrt(sq / n).toFixed(3), lowDb: +(10 * Math.log10(mean(low))).toFixed(1), highDb: +(10 * Math.log10(mean(high))).toFixed(1) }; };
    const s = window.__carnivalScene, boss = s._boss, st = boss.dmg.pace.stand; const wait = () => new Promise((r) => setTimeout(r, 900)); const out = {};
    const hit = () => { const w = boss.weakNow(); s._hits._hitBoss(boss, w.x, w.y, 0, -1, false); };
    out.music = await read(); await wait();
    st._clock.left = 8; st._clock._untilMs = 1e9; out.block = await read(hit); await wait(); out.block2 = await read(hit); await wait();
    st._clock.left = 0; st._clock._next = 99; out.hit = await read(hit); await wait(); out.hit2 = await read(hit); return out; })()`)), pg.errors);
  await pg.close();
});

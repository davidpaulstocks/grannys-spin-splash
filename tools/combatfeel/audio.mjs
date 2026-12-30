// docs/COMBAT_FEEL_2026-12-30.md, appendix A. Renders the game's own hit sounds offline through the dev build's modules and saves the samples. Kept as text; copy to tools/combatfeel/audio.mjs to use.
/** Offline render of the game's own hit sounds (read-only): returns samples for analysis. node audio.mjs <port> */
import { writeFileSync } from 'node:fs';
import { withBrowser, sleep, waitFor } from './cdp.mjs';
const PORT = Number(process.argv[2] ?? 0);
await withBrowser('combatfeel-audio', PORT, async (browser, port) => {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId, width: 800, height: 600 });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, q) => browser.send(m, q, sessionId);
  const ev = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await s('Runtime.enable'); await s('Page.enable');
  await s('Page.navigate', { url: `http://127.0.0.1:${port}/?cap=audio` });
  await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive()'), 180000, 'scene');
  await sleep(1500);
  const out = await ev(`(async () => {
    const { makeHitBuffers, scheduleHit } = await import('/src/audio/hits/HitVoicePlayer.ts');
    const { planHit } = await import('/src/scenes/carnival/hitsound/hitPlan.ts');
    const { HIT_LEVEL } = await import('/src/audio/hits/hitVoices.data.ts');
    const RATE = 44100, MASTER = 0.65, SEC = 0.8;
    const chord = [43, 47, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91, 95];
    const cases = {
      'soft kill (small creature, chain 1)': { material: 'soft', size: 140, chain: 1, final: true, bullseye: false, chord },
      'soft kill, chain 6': { material: 'soft', size: 140, chain: 6, final: true, bullseye: false, chord },
      'soft soak (not final)': { material: 'soft', size: 140, chain: 1, final: false, bullseye: false, chord },
      'hard kill': { material: 'hard', size: 140, chain: 1, final: true, bullseye: false, chord },
      'heavy kill (big)': { material: 'heavy', size: 220, chain: 1, final: true, bullseye: false, chord },
      'air kill (balloon)': { material: 'air', size: 140, chain: 1, final: true, bullseye: false, chord },
      'bullseye soft kill': { material: 'soft', size: 140, chain: 1, final: true, bullseye: true, chord },
      'boss weak point': { material: 'boss-weak', size: 150, chain: 1, final: true, bullseye: false, chord },
      'boss body': { material: 'boss-body', size: 150, chain: 1, final: true, bullseye: false, chord },
      'boss muted (guard)': { material: 'boss-muted', size: 150, chain: 1, final: true, bullseye: false, chord },
    };
    const res = {};
    for (const [name, ask] of Object.entries(cases)) {
      const ctx = new OfflineAudioContext(1, Math.ceil(SEC * RATE), RATE);
      const master = ctx.createGain(); master.gain.value = MASTER; master.connect(ctx.destination);
      const layers = planHit(ask);
      scheduleHit(ctx, master, makeHitBuffers(ctx), layers, 0, 0.05, HIT_LEVEL);
      const buf = (await ctx.startRendering()).getChannelData(0);
      res[name] = { layers: layers.map(l => ({ voice: l.voice, gain: +l.gain.toFixed(2), rate: +l.rate.toFixed(2) })), samples: Array.from(buf, v => Math.round(v * 32767)) };
    }
    return res;
  })()`);
  writeFileSync('hits-audio.json', JSON.stringify(out));
  console.log('rendered', Object.keys(out).length);
  await browser.send('Target.closeTarget', { targetId });
});

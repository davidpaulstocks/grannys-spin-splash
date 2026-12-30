/**
 * Renders the Carnival's hits offline, as they were (`old`) and re-voiced (`new`), and saves the samples for
 * `measure.py`; and reads the band with hits on it (`__renderHits`). Read-only. node tools/hitsound/measure.mjs <port> <out.json>
 */
import { writeFileSync } from 'node:fs';
import { openPage, PROFILES, withBrowser } from '../freeaim/cdp.mjs';

const PORT = Number(process.argv[2] ?? 5791);
const OUT = process.argv[3] ?? 'hits-audio.json';
await withBrowser('hitsound', PORT, async (browser) => {
  const page = await openPage(browser, PROFILES.desk, `http://localhost:${PORT}/?verb=carnival&hitsoundmeasure=1`);
  const out = await page.ev(`(async () => {
    const { makeHitBuffers, scheduleHit } = await import('/src/audio/hits/HitVoicePlayer.ts');
    const { planHit } = await import('/src/scenes/carnival/hitsound/hitPlan.ts');
    const { planSmack } = await import('/src/scenes/carnival/hitsound/smackPlan.ts');
    const { playCry } = await import('/src/scenes/carnival/hitsound/hitSound.ts');
    const { CRY } = await import('/src/scenes/carnival/hitsound/smackPlan.data.ts');
    const { depthMix } = await import('/src/audio/garden/gardenRules.ts');
    const { HIT_LEVEL } = await import('/src/audio/hits/hitVoices.data.ts');
    const { renderHits } = await import('/src/dev/renderHits.ts');
    const RATE = 44100, MASTER = 0.65, SEC = 0.8;
    const chord = [43, 47, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91, 95];
    const base = { material: 'soft', size: 140, chain: 1, final: true, bullseye: false, chord };
    const cases = {
      'soak (does not finish)': { ...base, final: false },
      'soft kill': base,
      'soft kill, chain 6': { ...base, chain: 6 },
      'soft kill, landed at 0.8 deep': { ...base, u: 0.8 },
      'hard kill': { ...base, material: 'hard' },
      'balloon kill': { ...base, material: 'air' },
      'heavy kill': { ...base, material: 'heavy', size: 220 },
      'bullseye kill': { ...base, bullseye: true },
      'boss weak point': { ...base, material: 'boss-weak', size: 150, bossHit: true },
      'boss body': { ...base, material: 'boss-body', size: 150, bossHit: true },
      'boss guarded': { ...base, material: 'boss-muted', size: 150, bossHit: true },
      'boss last blow': { ...base, material: 'boss-weak', size: 150 },
    };
    const render = async (play) => {
      const ctx = new OfflineAudioContext(1, Math.ceil(SEC * RATE), RATE);
      const master = ctx.createGain(); master.gain.value = MASTER; master.connect(ctx.destination);
      play(ctx, master);
      return Array.from((await ctx.startRendering()).getChannelData(0), (v) => Math.round(v * 32767));
    };
    const res = { old: {}, new: {}, cry: {} };
    for (const [voice, plan] of [['old', planHit], ['new', planSmack]])
      for (const [name, c] of Object.entries(cases)) {
        const ask = { ...c, final: voice === 'new' && c.bossHit ? false : c.final };
        const layers = voice === 'new' ? plan(ask, 0, RATE) : plan(ask);
        res[voice][name] = { layers: layers.map((l) => [l.voice, +l.gain.toFixed(2), +l.rate.toFixed(2)]), samples: await render((ctx, master) => {
          let dest = master, level = HIT_LEVEL;
          if (c.u !== undefined) {
            const m = depthMix(c.u, voice === 'new');
            dest = ctx.createBiquadFilter(); dest.type = 'lowpass'; dest.frequency.value = m.lowpassHz; dest.connect(master); level *= m.gain;
          }
          scheduleHit(ctx, dest, makeHitBuffers(ctx), layers, 0, 0.05, level);
        }) };
      }
    for (const id of ['rubber_duck', 'balloons', 'dust_bunny', 'gnome', 'a', 'b', 'c', 'd', 'e', 'f'])
      res.cry[id] = { layers: [], samples: await render((ctx, master) => { const b = ctx.createGain(); b.gain.value = CRY.level; b.connect(master); playCry(ctx, b, 0.05, id); }) };
    res.band = { old: await renderHits(['garden', 'kitchen', 'space'], false), new: await renderHits(['garden', 'kitchen', 'space'], true) };
    return res;
  })()`);
  writeFileSync(OUT, JSON.stringify(out));
  console.log('rendered to', OUT, 'page errors:', page.errors.length, page.errors[0] ?? '');
  await page.close();
});

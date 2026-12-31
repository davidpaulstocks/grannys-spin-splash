#!/usr/bin/env node
/**
 * Renders the win and the wheel's sounds offline through the dev build's own modules, behind the game's
 * master volume, and prints each one's peak and loudness; fails when a peak reaches 0.9.
 *   node tools/reward-check/levels.mjs [port]
 */
import { withBrowser, openPage, PROFILES } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5931);
await withBrowser('reward-levels', port, async (browser) => {
  const page = await openPage(browser, PROFILES.desk, `http://localhost:${port}/?verb=carnival`);
  const rows = await page.ev(`(async () => {
    const at = (p) => import('/src/' + p);
    const [syn, ladder, win, scores, rules, cage] = await Promise.all([at('scenes/carnival/reward/sound/rewardSynth.ts'), at('scenes/carnival/reward/sound/tickLadder.ts'), at('scenes/carnival/win/winSynth.ts'), at('audio/scores/index.ts'), at('scenes/carnival/unlock/unlockRules.ts'), at('scenes/carnival/reward/sound/cageSynth.ts')]);
    const RATE = 44100, MASTER = 0.65, T = 0.05, hz = rules.midiHz;
    const spin = []; for (let t = 0, gap = 55; t < 2200; t += gap, gap = Math.min(350, gap * 1.12)) spin.push(t);
    const chord = (id) => { const s = scores.resolveScore(id); return ladder.landingChord(s.tonic, s.mode).map(hz); };
    const cases = { rattle: (c, d) => cage.buildRattle(c, d, T, 0.18), crash: (c, d) => cage.buildCrash(c, d, T, 0.32, chord('garden').slice(1)), landing: (c, d) => syn.buildLanding(c, d, T, 784), idle: (c, d) => syn.buildPeg(c, d, T, 1, null), ratchet: (c, d) => syn.buildRatchet(c, d, T, 1),
      spin: (c, d) => ladder.tickLadder(spin, 'G', 'major').forEach((p) => syn.buildPeg(c, d, T + p.atMs / 1000, p.level, hz(p.midi))),
      riser: (c, d) => { const r = syn.buildPullRiser(c, d, T); r.set(1); },
      ooh: (c, d) => { win.buildWhoosh(c, d, T, 0.35); syn.buildOoh(c, d, T + 0.05); }, cheer: (c, d) => syn.buildCheer(c, d, T),
      claim: (c, d) => { win.buildStamp(c, d, T); win.buildWhoosh(c, d, T + 0.04, 0.7); } };
    for (const s of scores.SCORES) cases['land ' + s.id] = (c, d) => syn.buildLand(c, d, T, chord(s.id), true);
    const rows = [];
    for (const [name, play] of Object.entries(cases)) {
      const c = new OfflineAudioContext(1, RATE * 3, RATE), g = c.createGain();
      g.gain.value = MASTER; g.connect(c.destination); play(c, g);
      const x = (await c.startRendering()).getChannelData(0);
      let peak = 0, best = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i + 4410 < x.length; i += 2205) { let q = 0; for (let j = 0; j < 4410; j++) q += x[i + j] ** 2; best = Math.max(best, Math.sqrt(q / 4410)); }
      rows.push([name, peak, best]);
    }
    return rows;
  })()`);
  for (const [n, peak, rms] of rows) console.log(n.padEnd(24), 'peak', peak.toFixed(3), ' loudest 100 ms', rms.toFixed(3), peak < 0.9 ? '' : ' TOO LOUD');
  if (rows.some((r) => r[1] >= 0.9) || page.errors.length) process.exitCode = 1;
});

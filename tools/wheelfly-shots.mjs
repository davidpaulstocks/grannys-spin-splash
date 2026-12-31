/** Wheel uplift check (headless Chrome, takes .claude/chrome.lock): node tools/wheelfly-shots.mjs <port> <phone|tablet|desk> <outdir> [step=120] [slow=1]
 *  Steps the wheel launch overlay by hand (a frame every `step` ms of the beat) so every frame of the spin, flight and arrival is seen. */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep, waitFor } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5871);
const prof = process.argv[3] ?? 'phone';
const out = process.argv[4] ?? join(root, 'reports', '_wf');
const step = Number(process.argv[5] ?? 120);
const slow = Number(process.argv[6] ?? 1);
const extra = process.argv[7] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&arm=wheel:on&wheeldemo=1&place=garden${extra}`;
mkdirSync(out, { recursive: true });
await withBrowser('wfly-' + prof, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot, s } = page;
  if (slow > 1) await s('Emulation.setCPUThrottlingRate', { rate: slow });
  const G = 'window.__gameForDebug.scene.getScene("WheelLaunchScene")';
  await waitFor(() => ev(`(()=>{const sc=${G};return !!(sc&&sc._card)})()`), 60000, 'the wheel card');
  await ev(`(()=>{const sc=${G};sc._ending=true;})()`);
  await sleep(2500);
  console.log('winner', await ev(`${G}._data.choice.id`));
  const total = await ev(`(()=>{const t=${G}._times;return t.idleMs+t.spinMs+t.landMs+t.flightMs})()`);
  let n = 0;
  const times = [];
  for (let t = 0; t <= total + 100; t += step) times.push(t);
  const stats = [];
  for (const t of times) {
    const ms = await ev(`(()=>{const sc=${G};const t0=performance.now();sc._card.update({cardIn:Math.min(1,${t}/240),dive:0,tMs:${t}},{x:0,y:0});return performance.now()-t0})()`);
    stats.push(ms);
    await sleep(60);
    await shot(join(out, `f${String(n++).padStart(3, '0')}.jpg`));
  }
  console.log('frames', n, 'update ms max', Math.max(...stats).toFixed(1), 'mean', (stats.reduce((a, b) => a + b, 0) / stats.length).toFixed(2));
  console.log('errors', JSON.stringify(page.errors));
});

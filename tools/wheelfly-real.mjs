/** Real win path: node tools/wheelfly-real.mjs <port> <phone|desk> <outdir> [cpuSlow=1] [extraQuery] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';
const port = Number(process.argv[2] ?? 5871), prof = process.argv[3] ?? 'phone', out = process.argv[4], slow = Number(process.argv[5] ?? 1), extra = process.argv[6] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&arm=wheel:on&place=garden${extra}`;
mkdirSync(out, { recursive: true });
await withBrowser('wfr-' + prof, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot, s } = page;
  await sleep(6000);
  if (slow > 1) await s('Emulation.setCPUThrottlingRate', { rate: slow });
  const t0 = Date.now();
  await ev('window.__carnivalScene._endRound(true)');
  let n = 0;
  while (Date.now() - t0 < 11000) { await shot(join(out, `f${String(n++).padStart(3, '0')}.jpg`)); await sleep(80); }
  console.log('place', await ev('window.__carnivalScene._placeId'), 'frames', n, 'errors', JSON.stringify(page.errors));
});

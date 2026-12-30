/** V3 life probe (headless Chrome, takes .claude/chrome.lock): node tools/v3life-probe.mjs <port> <tag> [phone|desk] [v3life=0|1]
 *  Spawns the Garden gang, runs 10 s with a single hit at 3 s and a chain of three at 6 s, prints the pose variance per creature and the clips seen, and saves a frame sheet. */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5881);
const tag = process.argv[3] ?? 'v3life';
const prof = process.argv[4] ?? 'phone';
const on = process.argv[5] ?? '1';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&v3life=${on}`;
const IDS = ['gang_crowling','gang_pip','gang_slug','gang_mole','gang_rat','gang_magpie','gang_wasp','gang_gnome','gang_snail','gang_sergeant'];
mkdirSync(join(root, 'reports', 'v3life'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot } = page;
  await sleep(4000);
  for (const id of IDS) await ev(`window.__carnivalScene.debug().spawn('${id}')`);
  await sleep(2500);
  await ev('window.__v3life && window.__v3life.reset()');
  const hit = (n) => ev(`(()=>{let k=0;for (const t of window.__carnivalScene._field.list) if (t.maxHp>1 && k++<${n}) t.noteHit();})()`);
  const out = (n) => join(root, 'reports', 'v3life', `${tag}-${prof}-${on}-${n}.jpg`);
  let f = 0;
  for (let ms = 0; ms < 10000; ms += 250) {
    if (ms === 3000) await hit(1);
    if (ms === 6000) { await hit(1); await sleep(150); await hit(1); await sleep(150); await hit(1); }
    if (ms >= 2750 && ms <= 4750 && ms % 500 === 0 || ms >= 6000 && ms <= 7500 && ms % 250 === 0) await shot(out(f++));
    await sleep(250);
  }
  console.log(tag, prof, 'v3life=' + on, JSON.stringify(await ev('JSON.stringify(window.__v3life && {r:window.__v3life.probe(), seen:window.__v3life.seen})')));
  console.log('errors', page.errors.length, page.errors.slice(0, 3));
  await page.close();
});

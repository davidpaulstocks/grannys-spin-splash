/** Wheel check (headless Chrome, takes .claude/chrome.lock): node tools/wheel-shots.mjs <port> <tag> [phone|desk] [extra] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5871);
const tag = process.argv[3] ?? 'wheel';
const prof = process.argv[4] ?? 'desk';
const extra = process.argv[5] ?? '&arm=wheel:on';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot } = page;
  const out = (n) => join(root, 'reports', `${tag}-${prof}-${n}.jpg`);
  const save = () => ev('(()=>{const s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/save/i.test(k))||"")||"{}");return JSON.stringify({next:s.wheelNext&&{id:s.wheelNext.id,gold:s.wheelNext.gold,ring:s.wheelNext.ring.map(r=>r.id+(r.gold?"*":""))},cur:s.wheelCurrent,spins:s.wheelSpins,lap:s.wheelLap,freed:s.carnivalFreed,stars:s.showStars})})()');
  await sleep(500);
  await shot(out('a-load'));
  await sleep(6500);
  console.log('before win', await save());
  await ev('window.__carnivalScene._endRound(true)');
  const t0 = Date.now();
  for (let i = 0; i < 14; i++) {
    await sleep(380);
    await shot(out(`b-win-${String(i).padStart(2, '0')}`));
  }
  console.log('after win', await save(), Date.now() - t0);
  await sleep(3000);
  console.log('place now', await ev('window.__carnivalScene._placeId'));
  console.log('wl', await ev('JSON.stringify(window.__wl)'));
  console.log('errors', JSON.stringify(page.errors));
});

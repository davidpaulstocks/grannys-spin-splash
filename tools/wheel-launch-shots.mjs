/** Wheel launch checks (headless Chrome, takes .claude/chrome.lock): node tools/wheel-launch-shots.mjs <port> <tag> <intro|off|loss|return> [phone|desk] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep, waitFor } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5871);
const tag = process.argv[3] ?? 'wl';
const mode = process.argv[4] ?? 'intro';
const prof = process.argv[5] ?? 'phone';
const arm = mode === 'off' ? '&wheel=0' : '&arm=wheel:on';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1${mode === 'return' ? '' : '&place=garden'}${arm}`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot, s } = page;
  const out = (n) => join(root, 'reports', `${tag}-${mode}-${prof}-${n}.jpg`);
  const burst = async (name, count, gap) => { for (let i = 0; i < count; i++) { await shot(out(`${name}-${String(i).padStart(2, '0')}`)); await sleep(gap); } };
  const saveInfo = () => ev('(()=>{const k=Object.keys(localStorage).find(k=>/save/i.test(k));const x=JSON.parse(localStorage.getItem(k)||"{}");return JSON.stringify({cur:x.wheelCurrent,next:x.wheelNext&&x.wheelNext.id,spins:x.wheelSpins,freed:x.carnivalFreed})})()');
  if (mode === 'intro') { await burst('a', 8, 280); console.log('save', await saveInfo()); }
  else if (mode === 'loss') {
    await sleep(6500); console.log('before', await saveInfo());
    await ev('window.__carnivalScene._endRound(false)'); await sleep(700); await burst('a', 6, 500); console.log('after loss', await saveInfo());
  } else if (mode === 'off') {
    await sleep(6500); await ev('window.__carnivalScene._endRound(true)'); await burst('a', 10, 380); console.log('save', await saveInfo());
  } else if (mode === 'return') {
    await sleep(6500); const keep = await saveInfo(); await ev('window.__carnivalScene._endRound(true)'); await sleep(1200);
    console.log('before', keep, 'mid-win', await saveInfo());
    await s('Page.reload'); await sleep(300);
    await burst('r', 12, 300); console.log('after reload', await saveInfo());
    await waitFor(() => ev('!!window.__carnivalScene && window.__carnivalScene.sys.isActive()'), 60000, 'carnival');
    console.log('place', await ev('window.__carnivalScene._placeId'));
    await s('Page.reload'); await sleep(2500); await waitFor(() => ev('!!window.__carnivalScene'), 60000, 'carnival'); await sleep(1500);
    console.log('place after 2nd reload', await ev('window.__carnivalScene._placeId'), await saveInfo());
  }
  console.log('errors', JSON.stringify(page.errors));
});

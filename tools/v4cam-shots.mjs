/** V4 camera and FX frame sheets (headless Chrome, takes .claude/chrome.lock): node tools/v4cam-shots.mjs <port> <tag> [phone|desk] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5881);
const tag = process.argv[3] ?? 'v4cam';
const prof = process.argv[4] ?? 'desk';
const extra = process.argv[5] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, s, shot } = page;
  await sleep(5000);
  const out = (n) => join(root, 'reports', `${tag}-${prof}-${n}.jpg`);
  const hook = (c) => ev(`window.__stage3d && window.__stage3d.debugShot('${c}')`);
  // intro fly-in
  await hook('entry');
  for (const [i, t] of [0, 450, 500, 600].entries()) { await sleep(t); await shot(out(`intro-${i}`)); }
  await sleep(1500);
  // bomb streak: click toward the top of the wall and grab frames while it flies
  const W = PROFILES[prof].w, H = PROFILES[prof].h;
  const tx = W * 0.5, ty = H * 0.3;
  for (const t of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type: t, x: tx, y: ty, button: t === 'mouseMoved' ? 'none' : 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  for (let i = 0; i < 4; i++) { await shot(out(`streak-${i}`)); }
  await sleep(1500);
  // gloat dolly
  await hook('gloat'); await sleep(200); await shot(out('gloat-0')); await sleep(1500); await shot(out('gloat-1')); await hook('off');
  await sleep(1200);
  // orbit
  await hook('orbit');
  for (const [i, t] of [300, 400, 400, 400].entries()) { await sleep(t); await shot(out(`orbit-${i}`)); }
  await sleep(1500);
  // win pull-back
  await hook('win'); await sleep(1800); await shot(out('win-0')); await hook('off');
  console.log(prof, 'errors', JSON.stringify(page.errors));
  await page.close();
});

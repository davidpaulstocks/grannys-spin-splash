/** Antarctica hit frames (headless Chrome): node tools/antlines-shots.mjs <port> <place> [extra query] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';
const port = Number(process.argv[2] ?? 5871);
const place = process.argv[3] ?? 'antarctica';
const extra = process.argv[4] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=${place}${extra}`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(`ant-${place}`, port, async (browser) => {
  const page = await openPage(browser, PROFILES.phone, `http://localhost:${port}/${F}`);
  const { s, shot } = page;
  await sleep(9000);
  const W = PROFILES.phone.w, H = PROFILES.phone.h;
  const tag = `${place}${extra.replace(/\W+/g, '_')}`;
  for (let n = 0; n < 6; n++) {
    const x = W * (0.3 + 0.1 * n), y = H * 0.35;
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: H * 0.8 }] });
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    for (let i = 0; i < 3; i++) { await sleep(120); await shot(join(root, 'reports', `antl-${tag}-${n}-${i}.jpg`)); }
  }
  console.log('errors', JSON.stringify(page.errors));
  await page.close();
});

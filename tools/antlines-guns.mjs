/** Antarctica boss + gun frames: node tools/antlines-guns.mjs <port> <gun,gun> [extra] */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';
const port = Number(process.argv[2] ?? 5871);
const guns = (process.argv[3] ?? 'volcano_blaster').split(',');
const extra = process.argv[4] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=antarctica&guns=all${extra}`;
await withBrowser('antg', port, async (browser) => {
  const page = await openPage(browser, PROFILES.phone, `http://localhost:${port}/${F}`);
  const { s, ev, shot } = page;
  await sleep(8000);
  const W = PROFILES.phone.w, H = PROFILES.phone.h;
  for (const g of guns) {
    await ev(`(async()=>{const {saveManager}=await import('/src/systems/SaveManager.ts'); const {UnlockManager}=await import('/src/systems/UnlockManager.ts'); new UnlockManager(saveManager).selectGun('${g}'); const sc=window.__carnivalScene; sc.scene.restart({...sc.sys.settings.data});})()`);
    await sleep(7000);
    await ev(`window.__carnivalScene.debug().startBoss()`);
    await sleep(5000);
    for (let n = 0; n < 4; n++) {
      const x = W * (0.35 + 0.1 * n);
      await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: H * 0.35 }] });
      await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      for (let i = 0; i < 4; i++) { await sleep(100); await shot(join(root, 'reports', `antg-${g}-${n}-${i}.jpg`)); }
    }
  }
  console.log('errors', JSON.stringify(page.errors));
  await page.close();
});

/** Whether the wheel's overlay shows at a first-ever launch, and for ?wheeldemo=1: node tools/scarebig/wheel.mjs [port] */
import { withBrowser, openPage, PROFILES, sleep } from '../freeaim/cdp.mjs';
const PORT = Number(process.argv[2] ?? 5912);
await withBrowser('scarebig-wheel', PORT, async (b) => {
  for (const extra of ['', '&wheeldemo=1']) {
    const pg = await openPage(b, PROFILES.phone, `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=wheel:on${extra}`);
    let seen = false;
    for (let i = 0; i < 40; i++) { seen ||= await pg.ev('window.__carnivalScene.game.scene.getScenes(true).some((s) => s.sys.settings.key === "WheelLaunchScene")'); await sleep(100); }
    console.log(`first launch ${extra || '(plain)'}: wheel ${seen ? 'shown' : 'not shown'}, mode ${await pg.ev('window.__carnivalScene.debug().state().mode')}`, pg.errors.length ? pg.errors : '');
    await pg.close();
  }
});

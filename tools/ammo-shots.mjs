/** Boss-ammo frames (headless Chrome, takes .claude/chrome.lock): node tools/ammo-shots.mjs <port> <tag> <place,place,...> [extra-url-params]
 *  One page per place at 390x844: starts the boss, waits for a threat missile near its biggest and saves that frame. */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, root, sleep } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5901);
const tag = process.argv[3] ?? 'ammo';
const places = (process.argv[4] ?? 'garden').split(',');
const extra = process.argv[5] ?? '';
const PROF = { w: 390, h: 844, scale: 2, touch: true };
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  for (const place of places) {
    const url = `http://localhost:${port}/?verb=carnival&place=${place}${extra}`;
    const page = await openPage(browser, PROF, url);
    const { ev, shot } = page;
    await sleep(2500);
    await ev('window.__carnivalScene.debug().startBoss()');
    let best = 0, got = false, seen = false;
    for (let i = 0; i < 500; i++) {
      const r = await ev(`(()=>{const b=window.__carnivalScene._boss; if(!b) return 0; let w=0; for(const x of b.missiles){ if(x.on&&x.threat&&x.aimed) w=Math.max(w,x.img.displayWidth||0);} return w;})()`);
      if (r > 95) { seen = true; best = Math.max(best, r); await shot(join(root, 'reports', `${tag}-${place}.jpg`)); got = true; }
      else if (seen) break;
      await sleep(40);
    }
    console.log(place, got ? 'shot' : 'no threat seen', 'width', Math.round(best), page.errors.length ? page.errors : '');
    await page.close();
  }
});

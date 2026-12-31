/** Big surprise frames (headless Chrome, takes .claude/chrome.lock): node tools/surprise-shots.mjs <port> <place> <bounce|block> [file] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, root, sleep } from './freeaim/cdp.mjs';

const [port, place, role, file] = [
  Number(process.argv[2] ?? 5881),
  process.argv[3] ?? 'garden',
  process.argv[4] ?? 'bounce',
  process.argv[5],
];
const prof = { w: 414, h: 896, scale: 2, touch: true };
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1`;
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(`surp-${place}`, port, async (browser) => {
  const page = await openPage(browser, prof, `http://localhost:${port}/${F}`);
  const { ev, shot } = page;
  await sleep(6000);
  if (place !== 'garden') {
    await ev(
      `(()=>{const sc=window.__carnivalScene; sc.scene.restart({...sc.sys.settings.data, placeId:'${place}'});})()`,
    );
    await sleep(7000);
  }
  const pick = file ? `'${file}'` : 'null';
  const r = await ev(`(async()=>{const d=window.__bigSurprise; if(!d) return 'no director';
    const sc=window.__carnivalScene; d._moment=()=>({playing:true,opening:false,boss:false,cage:false,levelBadge:false,pick:false,chest:false,lessonPack:false,held:false}); const ros=d._roster; const e=ros.find(x=>x.role==='${role}'&&(!${pick}||x.file===${pick}))||ros[0];
    const k='surp_big_'+e.file; if(!sc.textures.exists(k)){ await new Promise(r=>{sc.load.image(k,'sprites/visitors/'+e.file+'.webp'); sc.load.once('complete',r); sc.load.start();}); }
    return JSON.stringify([e, d.start(e)]);})()`);
  console.log(place, role, r);
  for (let i = 0; i < 12; i++) {
    if (i >= 3 && i <= 5)
      await ev(
        `(()=>{const c=window.__bigSurprise.current; if(c){const h=c._hit; h.ref.hitAt(h.x,h.y);}})()`,
      );
    await shot(
      join(root, 'reports', `bigexit-${place}-${role}-${String(i).padStart(2, '0')}.jpg`),
    );
    await sleep(i < 3 ? 350 : 650);
  }
  console.log(
    'state',
    await ev(
      'JSON.stringify({s:window.__bigSurprise.started,h:window.__bigSurprise.hitsLanded,b:window.__bigSurprise.bursts})',
    ),
  );
  console.log('errors', page.errors);
  await page.close();
});

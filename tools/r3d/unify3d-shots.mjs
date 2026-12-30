/**
 * The cage, the chest, the loot and the big bouncers at 390x844, before (`&unify3d=0`) and after, as sheets.
 *   node tools/r3d/unify3d-shots.mjs <port> <place> [scenes: gang,close,loot,chest,open,cage,win] [arms: after,before]
 * Runs beside other lanes' browsers (its own port and profile). Writes reports/unify3d-<place>-<scene>-<arm>.jpg.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openPage, root, sleep, withBrowser } from '../freeaim/cdp.mjs';

const [port = '5493', place = 'garden', scenes = 'gang,close,chest,open,cage,win', arms = 'after,before'] =
  process.argv.slice(2);
const PHONE = { w: 390, h: 844, scale: 2, touch: true };
const S = 'window.__carnivalScene';
const spawn = (ids) => ids.map((i) => `${S}.debug().spawn('${i}')`).join(',');
const big = (file) => `(async()=>{const d=window.__bigSurprise,sc=${S};
  d._moment=()=>({playing:true,opening:false,boss:false,cage:false,levelBadge:false,pick:false,chest:false,lessonPack:false,held:false});
  const e=d._roster.find(x=>x.role==='bounce'&&x.file==='${file}'); if(!e) return 'none'; const k='surp_big_'+e.file;
  if(!sc.textures.exists(k)) await new Promise(r=>{sc.load.image(k,'sprites/visitors/'+e.file+'.webp'); sc.load.once('complete',r); sc.load.start();});
  return String(d.start(e));})()`;
/** Beats the villain, however little each hit may take from him. */
const BEAT = `(async()=>{for(let i=0;i<400;i++){const d=${S}.debug(); const b=d.state().boss; if(!b||b.hp<=0) return i;
  d.hurtBoss(3); await new Promise(r=>setTimeout(r,60));} return 'stands'})()`;
/** Where the first \`id\` in play is on the page (CSS px), and how big. */
const where = (id) => `(()=>{const sc=${S},t=sc._field.list.find(t=>t.def.id==='${id}'); if(!t) return null;
  const v=sc.cameras.main.worldView,k=${PHONE.w}/v.width; return {x:(t.x-v.x)*k,y:(t.y-v.y)*k,r:t.image.displayHeight*k}})()`;
/** Each look: what is done, how long until the first frame, how many frames and how far apart, ms. */
const LOOKS = {
  gang: { act: `(()=>[${spawn(['gnome'])}].join())()`, more: big('gnome'), wait: 900, n: 6, gap: 350 },
  close: { list: ['trophy', 'crown', 'cupcake'], n: 12, gap: 180 },
  loot: { act: `(()=>[${spawn(['trophy', 'crown', 'cupcake'])}].join())()`, wait: 900, n: 6, gap: 350 },
  chest: { act: `String(window.__clarity.chest())`, wait: 900, n: 6, gap: 260 },
  open: { act: `(()=>{const l=window.__clarity.d.ledge; l&&(l._dash?l._popOpen():l._knocked()); return !!l})()`, wait: 60, n: 8, gap: 130 },
  cage: { act: `(()=>{${S}.debug().startBoss(); return 1})()`, wait: 4500, n: 6, gap: 400 },
  win: { act: BEAT, wait: 0, n: 24, gap: 420 },
};

/** A square around one thing, as sharp as the phone draws it. */
async function crop(page, w, file) {
  const r = Math.max(60, w.r * 1.3);
  const clip = { x: Math.max(0, w.x - r), y: Math.max(0, w.y - r), width: r * 2, height: r * 2, scale: 1 };
  const got = await page.s('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip });
  writeFileSync(file, Buffer.from(got.data, 'base64'));
}

for (const arm of arms.split(',')) {
  const sheet = (files, name, cols, high) =>
    execFileSync('python3', [
      join(root, 'tools/r3d/stage-sheet.py'),
      join(root, 'reports', `unify3d-${place}-${name}-${arm}.jpg`),
      String(cols),
      String(high),
      ...files,
    ]);
  await withBrowser(`unify-${place}`, Number(port), async (browser) => {
    const extra = arm === 'before' ? '&unify3d=0' : '';
    const url = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}${extra}`;
    const page = await openPage(browser, PHONE, url);
    const at = mkdtempSync(join(tmpdir(), 'unify-'));
    await sleep(14000);
    console.log(arm, 'props', await page.ev(`JSON.stringify(window.__props3d ? [window.__props3d.shown(), window.__props3d.left()] : null)`));
    for (const name of scenes.split(',')) {
      const look = LOOKS[name];
      if (!look) continue;
      const files = [];
      try {
        if (look.list) {
          for (const id of look.list) {
            await page.ev(`${S}.debug().spawn('${id}')`);
            await sleep(500);
            for (let i = 0; i < look.n; i++) {
              const w = await page.ev(where(id));
              if (!w) break;
              files.push(join(at, `${id}-${i}.jpg`));
              await crop(page, w, files.at(-1));
              await sleep(look.gap);
            }
            while (files.length % look.n) files.push(files.at(-1));
          }
          sheet(files, name, look.n, 200);
          continue;
        }
        console.log(arm, name, await page.ev(look.act), look.more ? await page.ev(look.more) : '');
        await sleep(look.wait);
        for (let i = 0; i < look.n; i++) {
          const t = Date.now();
          files.push(join(at, `${name}-${i}.jpg`));
          await page.shot(files[i]);
          await sleep(Math.max(0, look.gap - (Date.now() - t)));
        }
        sheet(files, name, look.n > 6 ? 8 : 6, 520);
      } catch (err) {
        console.log(arm, name, String(err).slice(0, 200));
      }
    }
    console.log(arm, 'errors', page.errors);
    rmSync(at, { recursive: true, force: true });
    await page.close();
  });
}

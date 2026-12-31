/** Readable-targets check (phone 414x896, headless Chrome, shared chrome.lock): wave and boss frames, and how much each creature blends into the backdrop behind it.
 *   node tools/readable/contrast-check.mjs --tag before --port 5873 [--extra "&readable=0"] [--place garden] */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5873)); const EXTRA = flag('extra', ''); const PLACE = flag('place', 'garden');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=${PLACE}${EXTRA}`;
mkdirSync(join(root, 'reports'), { recursive: true });

/** In page: decode the screenshot, sample each creature's inner disc and the ring around it, score the blend with the game's own rule. */
const ANALYSE = (b64, items) => `(async()=>{
  const rules = await import('/src/scenes/carnival/readable/readableRules.ts');
  const img = new Image(); img.src='data:image/png;base64,${b64}'; await img.decode();
  const cv = document.createElement('canvas'); cv.width=img.width; cv.height=img.height; const cx=cv.getContext('2d',{willReadFrequently:true}); cx.drawImage(img,0,0);
  const items = ${JSON.stringify(items)};
  const sc = img.width / ${'${W}'};
  const out=[];
  const mean=(px)=>{ if(!px.length) return null; const s=[0,0,0]; for(const p of px){s[0]+=p[0];s[1]+=p[1];s[2]+=p[2]} return s.map(v=>Math.round(v/px.length)) };
  for (const it of items) {
    const X=it.sx*sc, Y=it.sy*sc, R=Math.max(4,it.sr*sc);
    const x0=Math.max(0,Math.floor(X-R*1.8)), y0=Math.max(0,Math.floor(Y-R*1.8)), w=Math.min(img.width-x0,Math.ceil(R*3.6)), h=Math.min(img.height-y0,Math.ceil(R*3.6));
    if (w<4||h<4) continue;
    const d=cx.getImageData(x0,y0,w,h).data; const inner=[], ring=[];
    for (let j=0;j<h;j++) for (let i=0;i<w;i++){ const dx=x0+i-X, dy=y0+j-Y, dd=Math.hypot(dx,dy); const k=(j*w+i)*4; const p=[d[k],d[k+1],d[k+2]];
      if (dd<=R*0.55) inner.push(p); else if (dd>=R*1.15&&dd<=R*1.7) { let near=false; for (const o of items) if (o!==it && Math.hypot(x0+i-o.sx*sc,y0+j-o.sy*sc)<o.sr*sc*1.1) {near=true;break} if(!near) ring.push(p) } }
    const c=mean(inner), b=mean(ring); if(!c||!b) continue;
    out.push({id:it.id,kind:it.kind,c,b,ratio:+rules.contrastRatio(c,b).toFixed(2),blend:+rules.blendScore(c,b).toFixed(2),blends:rules.blends(c,b)});
  }
  return out; })()`;

await withBrowser('readable-check', PORT, async (browser) => {
  const pg = await openPage(browser, PROFILES.phone, url);
  const { ev, s, shot } = pg;
  await waitFor(() => ev('window.__carnivalScene.debug().state().mode==="play"'), 120000, 'play');
  const W = await ev('window.innerWidth');
  const items = () => ev(`(()=>{const sc=window.__carnivalScene;const r=sc.game.canvas.getBoundingClientRect();const m=sc.cameras.main.matrix;
    return JSON.stringify(sc._fire.host.hittables().filter(h=>h.kind==="target").map(h=>{const p=m.transformPoint(h.x,h.y,{x:0,y:0});const k=r.width/sc.scale.width;const q=m.transformPoint(h.x+h.r,h.y,{x:0,y:0});
      const def=h.ref&&h.ref.def?h.ref.def.id:(h.ref&&h.ref.id)||'?';return {id:def,kind:h.kind,sx:r.left+p.x*k,sy:r.top+p.y*k,sr:Math.abs(q.x-p.x)*k}}))})()`).then(JSON.parse);
  const analyse = async (name) => {
    const r = await s('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(root, 'reports', `readable-${TAG}-${name}.png`), Buffer.from(r.data, 'base64'));
    const its = await items();
    const res = await ev(ANALYSE(r.data, its).replace('${W}', W));
    return { n: its.length, res };
  };
  const all = { wave: [], boss: [] };
  await sleep(5000);
  const NW = Number(flag('waves', 14)), NB = Number(flag('bosses', 8));
  for (let i = 0; i < NW; i++) { all.wave.push(await analyse('wave' + i)); await sleep(1500); }
  await ev('window.__carnivalScene.debug().startBoss()');
  await sleep(6000);
  for (let i = 0; i < NB; i++) { all.boss.push(await analyse('boss' + i)); await sleep(1500); }
  // JPEGs for the contact sheet
  const flat = (k) => all[k].flatMap((f) => f.res);
  const sum = (k) => { const a = flat(k); const bl = a.filter((x) => x.blends); const by = {}; for (const x of a) { (by[x.id] ??= []).push(x.blend); } const per = Object.entries(by).map(([id, v]) => `${id}:${(v.reduce((p, q) => p + q, 0) / v.length).toFixed(2)}(n${v.length})`).join(' ');
    return { measured: a.length, blendShare: +(bl.length / Math.max(1, a.length)).toFixed(2), meanBlend: +(a.reduce((p, q) => p + q.blend, 0) / Math.max(1, a.length)).toFixed(2), meanRatio: +(a.reduce((p, q) => p + q.ratio, 0) / Math.max(1, a.length)).toFixed(2), per }; };
  const out = { tag: TAG, place: PLACE, wave: sum('wave'), boss: sum('boss'), raw: all };
  writeFileSync(join(root, 'reports', `readable-${TAG}-${PLACE}.json`), JSON.stringify(out, null, 1));
  console.log('WAVE', JSON.stringify(out.wave)); console.log('BOSS', JSON.stringify(out.boss));
  console.log('errors', JSON.stringify(pg.errors));
});

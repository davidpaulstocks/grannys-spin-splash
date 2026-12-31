/** Pull sweep (headless Chrome, shared chrome.lock): straight pulls of growing length from two thumb anchors; prints power and landing depth.
 *   node tools/readable/pull-sweep.mjs --tag before --port 5871 [--extra "&softpull=0"] */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const TAG = flag('tag', 'run'); const PORT = Number(flag('port', 5871)); const EXTRA = flag('extra', '');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${EXTRA}`;
const HELP = `(()=>{const s=window.__carnivalScene,f=s._fire,host=f.host;const rect=()=>s.game.canvas.getBoundingClientRect();
window.__pp={screen(x,y){const r=rect();const p=s.cameras.main.matrix.transformPoint(x,y,{x:0,y:0});return{x:r.left+(p.x/s.scale.width)*r.width,y:r.top+(p.y/s.scale.height)*r.height}},
muzzle(){return host.muzzle()},
clear(){const d=window.__depthFireLive();if(!d.__w){const ob=d.bend.bind(d);d.bend=(lp,o,l)=>{const r=ob(lp,o,l);window.__pp.last=d.landing;return r};d.__w=true}this.last=null},
read(){const l=this.last;const sch=f.scheme._impl;const pl=(sch._sling??sch).lastPlan;return{land:l?{x:l.x,y:l.y,u:l.u}:null,power:pl?pl.power:null}}};
host.assistTargets=()=>[];host.hittables=()=>[];return true})()`;
const touch = (pg, type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q.x, y: q.y, id: i + 1 })) });
await withBrowser('readable-pull', PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene&&window.__carnivalScene._fire&&window.__carnivalScene._fire.host&&window.__carnivalScene.debug().state().mode==="play")'), 120000, 'play');
  await sleep(2500); await pg.ev(HELP); await pg.ev('window.__pp.clear()');
  const view = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');return {...view}})()`);
  const m = await pg.ev('window.__pp.muzzle()');
  const span = await pg.ev(`(()=>{const d=window.__depthFireLive();return {...d.place.span,topY:d.place.topY}})()`);
  const k = (await pg.ev('window.__pp.screen(100,100)')); const k2 = await pg.ev('window.__pp.screen(200,100)');
  const cssPerLogic = (k2.x - k.x) / 100;
  const anchors = { onLauncher: { x: m.x, y: Math.min(view.bottom - 70, m.y + 40) }, thumbLow: { x: view.centreX, y: view.bottom - 120 }, mid: { x: view.centreX, y: view.top + (view.bottom - view.top) * 0.58 } };
  const out = { view, muzzle: m, span, cssPerLogic, rows: [] };
  for (const [an, a] of Object.entries(anchors)) {
    // warm-up pull so the forgiving first shots are spent
    for (let w = 0; w < 4; w++) { const s0 = await pg.ev(`window.__pp.screen(${a.x},${a.y})`); const s1 = await pg.ev(`window.__pp.screen(${a.x},${a.y + 120})`); await touch(pg, 'touchStart', [s0]); await touch(pg, 'touchMove', [s1]); await sleep(120); await touch(pg, 'touchEnd', []); await sleep(700); }
    for (const css of [25, 50, 75, 100, 125, 150, 175, 200, 250, 300, 400]) {
      const L = css / cssPerLogic; const sa = await pg.ev(`window.__pp.screen(${a.x},${a.y})`);
      const q = await pg.ev(`window.__pp.screen(${a.x},${a.y + L})`);
      if (a.y + L > view.bottom) continue;
      await pg.ev('window.__pp.clear()');
      await touch(pg, 'touchStart', [sa]);
      for (let i = 1; i <= 4; i++) { await touch(pg, 'touchMove', [{ x: sa.x + (q.x - sa.x) * i / 4, y: sa.y + (q.y - sa.y) * i / 4 }]); await sleep(16); }
      await sleep(120);
      const r = await pg.ev('window.__pp.read()');
      await touch(pg, 'touchEnd', []); await sleep(500);
      out.rows.push({ an, css, power: r.power, landY: r.land && Math.round(r.land.y), u: r.land && +r.land.u.toFixed(2) });
    }
  }
  // Tap-to-throw still works: a plain tap on the lawn and a tap on the launcher each throw (shots counter rises).
  const taps = [];
  for (const [name, pt] of [['lawn', { x: m.x + 60, y: m.y - 320 }], ['launcher', { x: m.x, y: m.y + 20 }]]) {
    const before = await pg.ev('window.__carnivalScene._fire.shots');
    const sp = await pg.ev(`window.__pp.screen(${pt.x},${pt.y})`);
    await touch(pg, 'touchStart', [sp]); await sleep(60); await touch(pg, 'touchEnd', []); await sleep(600);
    taps.push({ name, threw: (await pg.ev('window.__carnivalScene._fire.shots')) - before });
  }
  out.taps = taps;
  mkdirSync(join(root, 'reports'), { recursive: true });
  writeFileSync(join(root, 'reports', `readable-pull-${TAG}.json`), JSON.stringify(out, null, 1));
  console.log('view', view.width, view.height, 'muzzle y', Math.round(m.y), 'fence y', Math.round(span.backY), 'top', view.top, 'css/logic', cssPerLogic.toFixed(3));
  for (const an of Object.keys(anchors)) console.log(an, out.rows.filter((r) => r.an === an).map((r) => `${r.css}px:p${r.power?.toFixed(2)}/u${r.u}/y${r.landY}`).join('  '));
  console.log('taps', JSON.stringify(taps));
  console.log('errors', pg.errors);
});

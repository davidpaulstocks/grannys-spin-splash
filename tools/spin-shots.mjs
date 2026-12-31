/** The earned spin, checked in headless Chrome (takes .claude/chrome.lock): node tools/spin-shots.mjs <port> <phone|desk> <outdir> [case,case]
 *  Cases: self (no press), pull (a full pull), weak (a tap), first (a first win, no press), max/litemax (a full pull after a later win), lite (the lite wheel), gold (streak of three), real (live presses on the real clock).
 *  Every case but `real` is hand-stepped on its own clock, so each frame is seen however slow the machine is. */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep, waitFor } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5877);
const prof = process.argv[3] ?? 'phone';
const out = process.argv[4] ?? join(root, 'reports', '_spin');
const cases = (process.argv[5] ?? 'self,pull,lite,gold,real').split(',');
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&wheeldemo=1&place=garden`;
mkdirSync(out, { recursive: true });
const G = 'window.__gameForDebug.scene.getScene("WheelLaunchScene")';
await withBrowser('spin-' + prof, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot, s } = page;
  await waitFor(() => ev(`(()=>{const sc=${G};return !!(sc&&sc._card&&sc._card.earned)})()`), 60000, 'the wheel');
  await ev(`(()=>{const sc=${G};sc._ending=true;})()`);
  await sleep(2500); // the small pictures
  /** A fresh wheel; `spin` picks the finish, `lite` the light wheel, `gold` a gold winner after three clean wins. */
  const make = (o) =>
    ev(`(async()=>{const sc=${G};
      sc._card.destroy();
      const c=sc._data.choice; const ids=c.ring.map(r=>r.id);
      const win=ids[2];
      sc._data={...sc._data,choice:{...c,id:win,spin:${o.spin ?? 0},gold:${!!o.gold},ring:ids.map((id,i)=>({id,gold:${o.gold ? 'id===win' : 'i===3'}}))}};
      if(${!!o.gold}){const m=await import('/src/scenes/carnival/wheel/wheelState.ts');const sv={showStars:{}};for(let i=0;i<3;i++)m.won(sv,'w'+i,true);}
      const R=await import('/src/scenes/carnival/reward/rewardSeam.ts');R.rewardSeam.reveal=null; // the wheel alone
      const L=await import('/src/systems/feelTier.ts');L.tripLightFx(${!!o.lite});
      sc._build(); const e=sc._card.earned; window.__T=0; e._clock.tick=()=>window.__T; sc._t=0;
      return {lite:e.mode.lite,first:e.first,mode:e.mode}})()`);
  const step = (ms) =>
    ev(`(()=>{const sc=${G};const c=sc._card,e=c.earned;window.__T=${ms};const t0=performance.now();
      const {heldK}=window; const h=sc._times.idleMs+sc._times.spinMs;
      if(e.open){sc._openAt??=${ms};} sc._t=e.open?h+(${ms}-sc._openAt):Math.min(h,${ms});
      c.update({cardIn:1,dive:0,tMs:sc._t},{x:0,y:0});
      return {ms:performance.now()-t0,beat:e.run.beat,near:e.run.speed,pegs:e.run.pegs.length,spunAt:e.run.spunAt,len:e.run.plan?.ms,open:e.open||e.revealing,gauge:e._gauge.debug,coins:e._coins.debug,charge:e.run.charge,win:e._choice.id,to:Math.round(((e.run.plan?.to??0)%(Math.PI*2))*1000)/1000}})()`);
  for (const name of cases.filter((c) => c !== 'real')) {
    const o = { self: { spin: 1 }, pull: { spin: 0 }, lite: { spin: 3, lite: true }, gold: { spin: 4, gold: true }, weak: { spin: 1 }, first: { spin: 0 }, max: { spin: 1 }, litemax: { spin: 1, lite: true } }[name];
    console.log(name, JSON.stringify(await make(o)));
    await ev(`${G}._openAt=undefined`);
    let n = 0;
    let after = 0;
    const cost = [];
    for (let t = 0; t < 9000 && after < 5; t += 100) {
      const v = await step(t);
      cost.push(v.ms);
      if (['pull', 'max', 'litemax', 'weak'].includes(name) && t === 900) await ev(`${G}._card.earned._pull._hooks.press()`);
      if (t === (name === 'weak' ? 1000 : 1600) && ['pull', 'max', 'litemax', 'weak'].includes(name)) await ev(`${G}._card.earned._pull._hooks.release()`);
      await sleep(50);
      await shot(join(out, `${prof}-${name}-${String(n++).padStart(2, '0')}.jpg`));
      if (t % 200 === 0 && (v.gauge.alpha > 0 || v.coins.of)) console.log(name, t, v.beat, JSON.stringify(v.gauge), JSON.stringify(v.coins));
      if (v.open) after++;
      if (v.beat === 'landed' && !after) console.log('landed', JSON.stringify(v), 'at', t);
    }
    if (name === 'pull') console.log('pegs', JSON.stringify(await ev(`${G}._card.earned.run.pegs.map(Math.round)`)));
    console.log('update ms max', Math.max(...cost).toFixed(1), 'mean', (cost.reduce((a, b) => a + b, 0) / cost.length).toFixed(2));
  }
  if (cases.includes('real')) {
    const touch = PROFILES[prof].touch;
    const { w, h } = PROFILES[prof];
    const at = { x: w / 2, y: h * 0.8 };
    const down = (y = at.y) => (touch ? s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y }] }) : s('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', buttons: 1, clickCount: 1, x: at.x, y }));
    const move = (y) => (touch ? s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: at.x, y }] }) : s('Input.dispatchMouseEvent', { type: 'mouseMoved', button: 'left', buttons: 1, x: at.x, y }));
    const up = () => (touch ? s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : s('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', buttons: 0, clickCount: 1, x: at.x, y: at.y }));
    const key = (type, code) => s('Input.dispatchKeyEvent', { type, code, key: code === 'Space' ? ' ' : 'Enter', windowsVirtualKeyCode: code === 'Space' ? 32 : 13 });
    const ways = {
      drag: async () => { await down(); for (let i = 1; i <= 6; i++) { await move(at.y + i * 16); await sleep(25); } await up(); },
      tap: async () => { await down(); await up(); },
      hold: async () => { await down(); await sleep(700); await up(); },
      space: async () => { await key('keyDown', 'Space'); await sleep(350); await key('keyUp', 'Space'); },
      enter: async () => { await key('keyDown', 'Enter'); await key('keyUp', 'Enter'); },
      none: async () => undefined,
      hurry: async () => { await down(); await up(); await sleep(700); await down(); await up(); },
    };
    const st = () => ev(`(()=>{const e=${G}._card.earned,r=e.run;return {beat:r?.beat,charge:r?.charge,open:e.open,len:r?.plan?.ms,way:r?.plan?.finish,at:Math.round(r?._ms??0),spun:Math.round(r?.spunAt??0),name:e._parts?.x,win:e._choice.id,angle:r?.angle}})()`);
    for (const [name, act] of Object.entries(ways)) {
      await make({ spin: 1 });
      await ev(`(()=>{const sc=${G};delete sc._card.earned._clock.tick;sc._t=0;sc._ending=false;})()`);
      await waitFor(async () => (await st()).beat === 'ready', 8000, 'ready');
      await act();
      let v = await st();
      const spun = v;
      for (let i = 0; i < 200 && !v.open; i++) { await sleep(30); v = await st(); }
      await ev(`${G}._ending=true`);
      console.log('real', name, JSON.stringify({ charge: v.charge, beatAfter: spun.beat, finish: v.way, len: v.len, spunAt: v.spun, open: v.open }));
    }
  }
  console.log('errors', JSON.stringify(page.errors));
});

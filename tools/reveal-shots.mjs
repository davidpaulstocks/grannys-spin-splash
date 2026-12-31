/**
 * The reveal, the claim, the flight and the arrival in headless Chrome (takes .claude/chrome.lock):
 * node tools/reveal-shots.mjs <port> <phone|desk> <win|press|gold|nogang|nopanels|reduced|return|first> <outdir> [next]
 * Writes a frame every ~60 ms named by the reveal's own clock, and prints what the run did.
 */
import { join } from 'node:path';
import { mkdirSync, rmSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep, waitFor } from './freeaim/cdp.mjs';

const [, , portArg = '5893', prof = 'phone', mode = 'win', out, nextArg = 'ship'] = process.argv;
const port = Number(portArg);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const place = mode === 'return' || mode === 'first' ? '' : '&place=garden';
const url = `http://localhost:${port}/?verb=carnival&arm=wheel:on${place}`;
await withBrowser('reveal', port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], url);
  const { ev, shot, s } = page;
  const press = async () => {
    const { w, h } = PROFILES[prof];
    await s('Input.dispatchMouseEvent', { type: 'mousePressed', x: w / 2, y: h * 0.3, button: 'left', clickCount: 1 });
    await s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: w / 2, y: h * 0.3, button: 'left', clickCount: 1 });
  };
  const place_ = () => ev('window.__carnivalScene._placeId');
  const saved = (js) => ev(`import('/src/systems/SaveManager.ts').then(({saveManager:m})=>{const s=m.load();${js}})`);
  let n = 0;
  const frames = async (ms, until) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      const d = await ev('(()=>{const r=window.__reveal&&window.__reveal();return r?r.beat+"-"+Math.round(r.ms):"none"})()');
      await shot(join(out, `f${String(n++).padStart(3, '0')}-${d}.jpg`));
      if (until && (await until())) return;
    }
  };
  if (mode === 'first') {
    await frames(6000);
    console.log('scenes', await ev('window.__carnivalScene.scene.manager.getScenes(true).map(x=>x.scene.key).join()'), 'reveal', await ev('!!window.__reveal'), 'place', await place_());
    return console.log('errors', JSON.stringify(page.errors));
  }
  await sleep(9000);
  if (mode === 'return') {
    // The last world won and the player gone before the next began: exactly what the save then holds.
    await saved(`const f={...(s.carnivalFreed||{}),garden:3};const {wheelCurrent,...r}=s;m.save({...r,carnivalFreed:f,showStars:{...s.showStars,garden:3},wheelSpins:1,wheelNext:{id:'${nextArg}',from:'garden',gold:false,ring:[{id:'${nextArg}',gold:false}],spin:0}});return 1`);
    await s('Page.reload');
    await waitFor(() => ev('!!window.__reveal'), 60000, 'the reveal');
    const held = async () => ev('(()=>{const c=window.__carnivalScene;return c&&c._built?Math.round(c.state.roundMs)+"/"+c._fire.shots:"-"})()');
    console.log('built below, roundMs/shots at start', await held());
    await frames(2600, async () => (await ev('window.__reveal().beat')) === 'done');
    console.log('roundMs/shots at the end', await held(), 'reveal', JSON.stringify(await ev('window.__reveal()')));
    await press();
    await sleep(120);
    console.log('after one press', await held(), 'place', await place_(), 'scenes', await ev('window.__carnivalScene.scene.manager.getScenes(true).map(x=>x.scene.key).join()'));
    await frames(900);
    await s('Page.reload');
    await sleep(6000);
    console.log('second reload: place', await place_(), 'reveal again', await ev('!!window.__reveal'));
    return console.log('errors', JSON.stringify(page.errors));
  }
  const gold = mode === 'gold';
  await saved(`m.save({...s,wheelNext:{id:'${nextArg}',from:'garden',gold:${gold},ring:[{id:'${nextArg}',gold:${gold}}],spin:0}});return 1`);
  await ev(`(async()=>{const c=window.__carnivalScene;window.__dbgPlace=c._placeId;
    const [{prefetchWinArt},{queueFlightPanels},{view}]=await Promise.all([import('/src/scenes/carnival/win/winPrefetch.ts'),import('/src/scenes/carnival/wheel/flyPanels.ts'),import('/src/utils/view.ts')]);
    ${mode === 'nopanels' ? '' : 'prefetchWinArt(c,"garden");'}
    window.__view=view;})()`);
  await sleep(mode === 'nopanels' ? 200 : 12000);
  if (mode === 'nogang')
    await ev(`import('/src/scenes/carnival/worlds/gangSets.ts').then(m=>{if(m.GANG_SETS['${nextArg}'])m.GANG_SETS['${nextArg}'].members.length=0})`);
  await ev(`(()=>{const c=window.__carnivalScene,v=window.__view;const hold=()=>{c.state.freezeMs=120};c.events.on('update',hold);
    const p=v.portrait;const w=p?300:240;
    window.__ok=window.__startReveal({scene:c,choice:{id:'${nextArg}',from:'garden',gold:${gold},ring:[],spin:0},fromId:'garden',first:${mode === 'win'},launch:false,
      mode:{lite:false,reduced:${mode === 'reduced'},confetti:${mode !== 'reduced'},flight:'${mode === 'reduced' ? 'fade' : 'map'}',jolts:true,buzz:true,particles:60},
      card:{x:v.centreX,y:v.top+v.height*0.3,w,h:w*0.7},depth:200},()=>{window.__doneAt=performance.now();c.events.off('update',hold);c._advance()});window.__at0=performance.now();})()`);
  if (mode === 'press') { await sleep(420); await press(); }
  // The first frame the new world runs on (the curtain is parting), told by the page itself.
  await ev(`(()=>{const t=()=>{const c=window.__carnivalScene;if(c&&c._placeId==='${nextArg}'&&c._built&&c.state.freezeMs<=0&&c._coldOpen&&c._coldOpen._s.ms>0){window.__live=performance.now();return}requestAnimationFrame(t)};t()})()`);
  await frames(9000, async () => await ev('window.__doneAt>0'));
  await waitFor(async () => (await ev('!!window.__live')), 20000, 'the new world').catch(async (e) => {
    console.log('stuck', await ev('(()=>{const c=window.__carnivalScene;return JSON.stringify(c?{place:c._placeId,built:c._built,freeze:c.state.freezeMs,open:c._coldOpen&&c._coldOpen._s}:null)})()'), JSON.stringify(page.errors));
    throw e;
  });
  console.log('started', await ev('window.__ok'), 'way', JSON.stringify(await ev('window.__reveal()')), 'done after ms', await ev('Math.round(window.__doneAt-window.__at0)'));
  const look = () => ev('(()=>{const c=window.__carnivalScene;return JSON.stringify({place:c._placeId,shots:c._fire.shots,roundMs:Math.round(c.state.roundMs),holds:c.state.coldOpenHolds,open:c._coldOpen&&c._coldOpen._s.kind,openMs:c._coldOpen&&Math.round(c._coldOpen._s.ms)})})()');
  console.log('first live frame', await look());
  await press();
  console.log('press sent', await ev('Math.round(performance.now()-window.__live)'), 'ms after it');
  await sleep(150);
  console.log('after one press', await look());
  await frames(1500);
  console.log('errors', JSON.stringify(page.errors));
});

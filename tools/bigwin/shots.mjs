/** The Big Win on the killing blow (headless Chrome, takes .claude/chrome.lock): node tools/bigwin/shots.mjs <port> <phone|desk> <first|later> [cpu throttle] [press at ms] [outDir] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from '../freeaim/cdp.mjs';

const [port, prof, which, rate, press] = [Number(process.argv[2] ?? 5930), process.argv[3] ?? 'phone', process.argv[4] ?? 'first', Number(process.argv[5] ?? 1), Number(process.argv[6] ?? 0)];
const dir = process.argv[7] ?? join(root, 'reports', 'p1-frames');
const url = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden`;
mkdirSync(dir, { recursive: true });
await withBrowser('p1bigwin', port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], url);
  const { ev, shot, s, errors } = page;
  await sleep(6000);
  if (which === 'later') {
    // A friend already home: the next win is not the first.
    await ev(`(()=>{const k=Object.keys(localStorage).find(k=>/save/i.test(k));const v=JSON.parse(localStorage.getItem(k));v.carnivalFreed={workshop:3};localStorage.setItem(k,JSON.stringify(v))})()`);
    await s('Page.reload'); await sleep(8000);
  }
  // As if the waves were over: else they (and his looming shadow) would run on under the win.
  await ev('(()=>{const c=window.__carnivalScene;c._director.phase="boss";c.debug().startBoss()})()');
  for (let i = 0; i < 60; i++) { if (await ev('window.__carnivalScene._boss?.state === "fight"')) break; await sleep(300); }
  await sleep(1200);
  const bank = () => ev(`(()=>{const v=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/save/i.test(k))));const st=window.__carnivalScene.state??window.__carnivalScene._state??{};return JSON.stringify({gold:v.carnivalGold,guns:v.unlockedGuns,held:v.selectedGunId,freed:v.carnivalFreed,stars:v.showStars,live:st.gold})})()`);
  console.log('before', await bank(), await ev('JSON.stringify(window.__progressDebug?.hoard?.()??null)'));
  if (rate > 1) await s('Emulation.setCPUThrottlingRate', { rate });
  // His last stand paces the damage, so his health is put at the end and hit until he goes down.
  await ev(`(async()=>{const c=window.__carnivalScene;for(let i=0;i<200&&c._boss?.state==='fight';i++){c._boss.hp=Math.min(c._boss.hp,0.5);c.debug().hurtBoss(3);await new Promise(r=>setTimeout(r,30))}})()`);
  let pressed = !press;
  // Kept across the change of world, which starts a new log.
  const t0 = Date.now();
  let n = 0;
  let log = [];
  while (Date.now() - t0 < 4200) {
    const st = JSON.parse((await ev('JSON.stringify(window.__bigWinDebug.state())')) ?? 'null');
    if (n === 0) console.log('state', JSON.stringify(st));
    if (!pressed && st && st.clock >= press) { pressed = true; await s('Input.dispatchMouseEvent', { type: 'mousePressed', x: 200, y: 300, button: 'left', clickCount: 1 }); await s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 200, y: 300, button: 'left', clickCount: 1 }); }
    if (rate > 1) await sleep(100);
    else await shot(join(dir, `${prof}-${which}${press ? '-press' : ''}-${String(n).padStart(2, '0')}-${st ? st.clock : 'end'}.jpg`));
    n++;
    const now = await ev('window.__bigWinDebug.log()');
    if (now.length >= log.length) log = now;
    if (process.env.DUMP && st && st.clock > 1500 && !globalThis.dumped) { globalThis.dumped = true; console.log(await ev(`JSON.stringify(window.__carnivalScene.children.list.filter(o=>o.visible&&o.alpha>0&&o.texture&&o.displayHeight>60&&o.y<420).map(o=>[o.texture.key,Math.round(o.x),Math.round(o.y),Math.round(o.displayHeight),+o.alpha.toFixed(2),o.depth,o.isTinted]))`)); }
  }
  console.log('log', JSON.stringify(log));
  console.log('after', await bank());
  console.log('mode', await ev('window.__carnivalScene.debug().state?.()?.mode ?? JSON.stringify(Object.keys(window.__carnivalScene.debug()))'), 'errors', JSON.stringify(errors));
});

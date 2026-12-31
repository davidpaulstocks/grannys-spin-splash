/** The Big Win frame by frame (headless Chrome, takes .claude/chrome.lock): the win's own clock is stepped by hand, so each picture is exactly where it says. node tools/bigwin/blast.mjs <port> <phone|desk> <first|later> <outDir> [step ms] [until ms] */
import { join } from 'node:path';
import { mkdirSync, rmSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep } from '../freeaim/cdp.mjs';

const [port, prof, which, dir, step, until] = [Number(process.argv[2]), process.argv[3], process.argv[4], process.argv[5], Number(process.argv[6] ?? 80), Number(process.argv[7] ?? 1520)];
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
await withBrowser('cageblast', port, async (browser) => {
  const { ev, shot, s, errors } = await openPage(browser, PROFILES[prof], `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden`);
  await sleep(6000);
  if (which === 'later') {
    await ev(`import('/src/systems/SaveManager.ts').then(({ saveManager: m }) => m.save({ ...m.load(), carnivalFreed: { workshop: 3 } }))`);
    await s('Page.reload'); await sleep(8000);
  }
  await ev('(()=>{const c=window.__carnivalScene;c._director.phase="boss";c.debug().startBoss()})()');
  for (let i = 0; i < 60; i++) { if (await ev('window.__carnivalScene._boss?.state === "fight"')) break; await sleep(300); }
  await sleep(1200);
  // The clock of any win from here on reads a time set by hand.
  await ev(`(async()=>{const {RewardClock}=await import('/src/scenes/carnival/reward/rewardClock.ts');window.__at=0;RewardClock.prototype.tick=function(){this._ms=Math.max(this._ms,window.__at);return this._ms}})()`);
  await ev(`(async()=>{const c=window.__carnivalScene;for(let i=0;i<200&&c._boss?.state==='fight';i++){c._boss.hp=Math.min(c._boss.hp,0.5);c.debug().hurtBoss(3);await new Promise(r=>setTimeout(r,30))}})()`);
  for (let t = 0; t <= until; t += step) {
    await ev(`new Promise(r=>{window.__at=${t};let n=0;const f=()=>++n<4?requestAnimationFrame(f):r();requestAnimationFrame(f)})`);
    await shot(join(dir, `${String(t).padStart(5, '0')}.jpg`));
  }
  console.log('log', JSON.stringify(await ev('window.__bigWinDebug.log().map(l=>[l.what,l.clock])')), 'errors', JSON.stringify(errors));
});

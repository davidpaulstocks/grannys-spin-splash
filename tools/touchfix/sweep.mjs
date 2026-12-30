/** Sensitivity sweep: finger pull length -> landing y (screen band), per profile. node tools/touchfix/sweep.mjs phone --port 5801 [--url-extra ...] */
import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'phone';
const PORT = Number(flag('port', 5801));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c${flag('url-extra', '')}`;
await withBrowser('touchfix-sweep', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  const info = await pg.ev(`(async()=>{const s=window.__carnivalScene;const {view}=await import('/src/utils/view.ts');const d=window.__depthFireLive();const m=s._fire.host.muzzle();
   return {view:{w:view.width,h:view.height,top:view.top,bottom:view.bottom,left:view.left,right:view.right},m,span:{...d.place.span},keys:Object.keys(d).slice(0,40), canvas:s.game.canvas.getBoundingClientRect().toJSON(), sw:s.scale.width, sh:s.scale.height}})()`);
  console.log(JSON.stringify(info));
  await pg.close();
});

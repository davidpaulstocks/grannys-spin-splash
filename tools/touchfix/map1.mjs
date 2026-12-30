import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
const PORT = 5801;
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off`;
await withBrowser('touchfix-map1', PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2000);
  console.log(await pg.ev(`(()=>{const s=window.__carnivalScene;const c=s.cameras.main;return JSON.stringify({zoom:c.zoom,sx:c.scrollX,sy:c.scrollY,wv:[c.worldView.x,c.worldView.y,c.worldView.width,c.worldView.height],w:c.width,h:c.height,sw:s.scale.width,sh:s.scale.height,rect:s.game.canvas.getBoundingClientRect(), bounds:[s.cameras.main.x, s.cameras.main.y]})})()`));
  await pg.close();
});

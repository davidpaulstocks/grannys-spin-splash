import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
const PORT = 5801;
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c`;
await withBrowser('touchfix-watch', PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  for (let i = 0; i < 40; i++) { const s = await pg.ev('JSON.stringify(window.__carnivalScene.debug().state())'); const c = JSON.parse(s); console.log(i * 8, c.mode, 'w', c.wave, c.phase, 'tg', c.targets, JSON.stringify(c.boss), c.shots); await sleep(8000); }
  await pg.close();
});

import { withBrowser, openPage, PROFILES, sleep } from './cdp.mjs';
const [prof = 'desk', ...exprs] = process.argv.slice(2);
const url = `http://localhost:5481/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden`;
await withBrowser('freeaim-explore', 5481, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await sleep(4000);
  console.log('errors', JSON.stringify(pg.errors));
  for (const e of exprs) { try { console.log(e, '=>', JSON.stringify(await pg.ev(e))); } catch (x) { console.log(e, 'ERR', String(x).slice(0, 300)); } }
  await pg.close();
});

import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'phone';
const PORT = Number(flag('port', 5801));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c`;
await withBrowser('touchfix-pos', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  const rows = [];
  for (let i = 0; i < 40; i++) {
    const r = await pg.ev(`(()=>{const h=window.__carnivalScene._fire.host.hittables().filter(x=>x.kind==='target');return h.map(x=>[Math.round(x.x),Math.round(x.y),Math.round(x.r),x.ref&&x.ref.def&&x.ref.def.id])})()`);
    rows.push(...r); await sleep(1000);
  }
  const ys = rows.map(r=>r[1]).sort((a,b)=>a-b);
  const q = p => ys[Math.floor(ys.length*p)];
  console.log('n', ys.length, 'min', ys[0], 'p10', q(.1), 'p25', q(.25), 'p50', q(.5), 'p75', q(.75), 'p90', q(.9), 'max', ys.at(-1));
  const byId = {}; for (const r of rows) (byId[r[3]] ??= []).push(r[1]);
  console.log(Object.entries(byId).map(([k,v])=>k+':'+Math.round(v.reduce((a,b)=>a+b)/v.length)+'(r'+rows.find(r=>r[3]===k)[2]+')').join(' '));
  await pg.close();
});

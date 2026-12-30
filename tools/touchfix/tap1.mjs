import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
const PORT = 5801;
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off`;
await withBrowser('touchfix-tap1', PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(3000);
  const r = await pg.ev(`(async()=>{const ts=await import('/src/scenes/carnival/touchfix/touchState.ts');const tr=await import('/src/scenes/carnival/touchfix/touchfixRules.ts');return {finger:ts.fingerNow(), fixing:tr.fixing(), on:tr.touchFixOn(), k:ts.cssPerLogical(), coarse: matchMedia('(pointer: coarse)').matches}})()`);
  console.log(r);
  await pg.ev(`window.__sc = (x, y) => { const s = window.__carnivalScene; const r = s.game.canvas.getBoundingClientRect(); const q = s.cameras.main.matrix.transformPoint(x, y, { x: 0, y: 0 }); return { x: r.left + (q.x / s.scale.width) * r.width, y: r.top + (q.y / s.scale.height) * r.height }; }`);
  let info = null; for (let i = 0; i < 40 && !info; i++) { info = await pg.ev(`(()=>{const h=window.__carnivalScene._fire.host.hittables().filter(x=>x.kind==='target'&&x.y>150&&x.y<480&&x.ref);if(!h.length)return null;return {w:window.__sc(h[0].x,h[0].y), lx:h[0].x, ly:h[0].y}})()`); if (!info) await sleep(500); }
  console.log(JSON.stringify(info)); const tp = info.w;
  await pg.ev(`(()=>{const d=window.__depthFireLive();window.__L=[];const ol=d.onLand;d.onLand=(b,f,u)=>{window.__L.push([Math.round(b.x),Math.round(b.y),f.power]);ol&&ol(b,f,u)};const ot=d.onThrow;d.onThrow=(f)=>{window.__L.push(['throw',f.power,f.band,Math.round(f.way)]);ot&&ot(f)}})()`);
  for (let i=0;i<6;i++){ await pg.s('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tp.x,y:tp.y,id:1}]}); await sleep(70); await pg.s('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(900); }
  console.log(await pg.ev('JSON.stringify(window.__L)'), JSON.stringify(info), await pg.ev('JSON.stringify(window.__carnivalScene._fire.host.muzzle())'), await pg.ev('JSON.stringify(window.__ft)'), await pg.ev('window.__carnivalScene._fire.shots'));
  await pg.close();
});

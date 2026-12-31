/**
 * Is a world after the Garden drawn, and is it filmed? node tools/blackworld/probe.mjs <port> <outdir> [WxH=1280x720] [wins=2] [extra query]
 * Wins each world through the real round end and win moment (wheel or map card), then takes, for every world: the page as a player sees it
 * (`page_*`), and what Poki's playtest recorder films (`film_*`, its rule copied below). Prints which canvases it films and how much is black.
 * ANGLE=swiftshader runs it on a software GPU. Serve a test-link build on <port> first (vite preview), or it starts the dev server.
 */
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { withBrowser, openPage, sleep, waitFor } from '../freeaim/cdp.mjs';

const [port, out] = [Number(process.argv[2] ?? 5877), process.argv[3] ?? '.'];
const [w, h] = (process.argv[4] ?? '1280x720').split('x').map(Number);
const wins = Number(process.argv[5] ?? 2), extra = process.argv[6] ?? '';
const url = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
mkdirSync(out, { recursive: true });

/**
 * Poki's recorder, as its SDK does it (poki-sdk-core, read 31 Dec 2026): it films a list of canvases with captureStream. The list is the game's own
 * (`playtestSetCanvas`) or the biggest canvases not hidden, and is made again only when one of them has left the page (looked at every 250 ms).
 */
const RECORDER = `(()=>{let own=[],src=[],vids=[];const inPage=(l)=>l.every(c=>document.body.contains(c));
 const find=()=>{if(own.length&&inPage(own))return own;let most=0,o=[];for(const c of document.getElementsByTagName('canvas')){const t=getComputedStyle(c),n=parseInt(t.width)*parseInt(t.height);
  if(!(n>=most)||t.display==='none'||t.visibility==='hidden')continue;if(n>most)o=[];o.push(c);most=n;}
  return o.sort((a,b)=>(parseInt(getComputedStyle(a).zIndex)||0)-(parseInt(getComputedStyle(b).zIndex)||0));};
 const film=(l)=>{src=l;for(const v of vids)v.srcObject.getTracks().forEach(t=>t.stop());vids=l.map(c=>{const v=document.createElement('video');v.muted=true;v.srcObject=c.captureStream(24);v.play().catch(()=>0);return v;});};
 const real=PokiSDK.playtestSetCanvas;PokiSDK.playtestSetCanvas=(l)=>{real?.(l);own=[].concat(l||[]);film(own);};
 film(find());setInterval(()=>{if(!src.length||!inPage(src))film(find());},250);
 window.__film=()=>{const g=window.__carnivalScene.game.canvas,c=document.createElement('canvas');c.width=640;c.height=Math.round(640*g.height/g.width);const x=c.getContext('2d');
  x.fillRect(0,0,c.width,c.height);for(const v of vids)if(v.readyState>1)x.drawImage(v,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height).data;let b=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<30)b++;
  return {films:src.map(s=>s===g?'game':s.style.zIndex<0?'stage':'launcher'),black:+(b/(d.length/4)).toFixed(3),url:c.toDataURL('image/jpeg',.8)};};})()`;
const STATE = `(()=>{const s=window.__carnivalScene,l=window.__lookLock?.();return {place:s._placeId,phase:l?.phase,tier:window.__tierWatch?.().tier,launcherDraws:window.__r3dPerf?.().renders}})()`;

await withBrowser('blackworld', port, async (browser) => {
  const page = await openPage(browser, { w, h, scale: 1, touch: false }, url);
  const { ev, shot } = page;
  const look = async (name) => {
    await shot(join(out, `page_${name}.jpg`));
    const g = await ev('window.__film()');
    writeFileSync(join(out, `film_${name}.jpg`), Buffer.from(g.url.split(',')[1], 'base64'));
    console.log(name, 'filmed:', g.films.join('+'), 'black', g.black, JSON.stringify(await ev(STATE)));
  };
  await sleep(2000);
  await ev(RECORDER);
  await sleep(4000);
  await look('0_garden');
  for (let i = 1; i <= wins; i++) {
    const from = await ev('window.__carnivalScene._placeId');
    await ev('window.__carnivalScene._endRound(true)');
    await waitFor(() => ev(`!!window.__carnivalScene?.sys.isActive() && window.__carnivalScene._placeId !== '${from}'`), 90000, 'the next world');
    for (const t of [1800, 6000]) { await sleep(t); await look(`${i}_${await ev('window.__carnivalScene._placeId')}_${t}`); }
  }
  console.log('errors', JSON.stringify(page.errors));
});

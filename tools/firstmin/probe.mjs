// What is on the stage in a first-ever player's first seconds (no input): node tools/firstmin/probe.mjs --port 5811 [--url-extra ...]
import { withBrowser, openPage, sleep } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2); const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5811)); const SECS = Number(flag('secs', 8));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1${flag('url-extra', '')}`;
await withBrowser('firstmin-probe', PORT, async (b) => {
  const pg = await openPage(b, { w: 414, h: 896, scale: 2, touch: true }, url);
  const info = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');const s=window.__carnivalScene;const f=s._fire.host;return {top:view.top,bottom:view.bottom,left:view.left,right:view.right,m:f.muzzle(),lanes:s._field&&s._field.lanes}})()`);
  console.log(JSON.stringify(info));
  const t0 = Date.now();
  while (Date.now() - t0 < SECS * 1000) {
    const r = await pg.ev(`(()=>{const s=window.__carnivalScene;const st=s.debug().state();const t=s._fire.host.hittables().filter(h=>h.kind==='target'&&h.ref).map(h=>h.id+'@'+Math.round(h.x)+','+Math.round(h.y)+' r'+Math.round(h.r));return {run:st.runMs,wave:st.wave,ph:st.phase,f30:window.__first30&&window.__first30(),t}})()`);
    console.log(JSON.stringify(r)); await sleep(500);
  }
  await pg.close();
});

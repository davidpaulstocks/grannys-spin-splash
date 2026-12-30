// probe: where does the landing ring go for a given finger drag (css px)? node tools/touchfix/ring.mjs [phone|phone414]
import { withBrowser, openPage, PROFILES, sleep, waitFor } from '../freeaim/cdp.mjs';
const url = `http://localhost:5801/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&aimopt=c&arm=jeop:off${process.argv[3] ?? ''}`;
await withBrowser('touchfix-ring', 5801, async (b) => {
  const pg = await openPage(b, { w: 414, h: 896, scale: 3, touch: true }, url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene._fire.host && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  await sleep(2500);
  await pg.ev(`(()=>{const d=window.__depthFireLive();window.__lastLand=null;const ob=d.bend.bind(d);d.bend=(lp,o,l)=>{const r=ob(lp,o,l);window.__lastLand=d.landing?{x:d.landing.x,y:d.landing.y}:null;return r};
  const s=window.__carnivalScene;window.__sc=(x,y)=>{const r=s.game.canvas.getBoundingClientRect(),c=s.cameras.main;return{x:r.left+((x-c.worldView.x)*c.zoom/s.scale.width)*r.width,y:r.top+((y-c.worldView.y)*c.zoom/s.scale.height)*r.height}}})()`);
  const m = await pg.ev('window.__carnivalScene._fire.host.muzzle()');
  const a = await pg.ev(`window.__sc(${m.x},${m.y + 60})`);
  const t = (type, q) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q.x, y: q.y, id: 1, radiusX: 18, radiusY: 18, force: 0.5 }] : [] });
  console.log('muzzle', JSON.stringify(m));
  for (const [dx, dy] of [[0, 40], [0, 80], [0, 120], [40, 80], [80, 80], [120, 80], [-80, 80], [80, 140]]) {
    await t('touchStart', a);
    for (let i = 1; i <= 12; i++) { await t('touchMove', { x: a.x + dx * i / 12, y: a.y + dy * i / 12 }); await sleep(16); }
    await sleep(250);
    console.log('drag', dx, dy, 'ring', JSON.stringify(await pg.ev('window.__lastLand')), 'targets', JSON.stringify(await pg.ev(`window.__carnivalScene._fire.host.hittables().filter(h=>h.kind==='target'&&h.ref).map(h=>[Math.round(h.x),Math.round(h.y)])`)));
    await t('touchMove', { x: a.x, y: a.y }); await t('touchEnd'); await sleep(1500);
  }
  await pg.close();
});

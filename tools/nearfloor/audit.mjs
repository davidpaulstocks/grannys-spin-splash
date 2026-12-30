/**
 * Near-floor audit + chest frames (docs/GARDEN_NEARFLOOR_CHEST_2026-12-30.md).
 *   node tools/nearfloor/audit.mjs [--port 5801] [--secs 60] [--extra "&nearfloor=0"] [--tag t]
 * Plays the Garden at 414x896 with the owner's link and samples every live target's screen y (hit circle) 4x a second; prints the
 * deepest-near point per creature id and a count of samples nearer than the floor line, then forces the chest and takes frames.
 */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const PORT = Number(flag('port', 5801)); const SECS = Number(flag('secs', 60)); const TAG = flag('tag', 'nf');
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden&arm=jeop:off${flag('extra', '')}`;
await withBrowser('nearfloor-' + TAG, PORT, async (b) => {
  const pg = await openPage(b, PROFILES.phone, url);
  await waitFor(() => pg.ev('window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
  const info = await pg.ev(`(async()=>{const {view}=await import('/src/utils/view.ts');const {playBottom}=await import('/src/scenes/carnival/playArea.ts');const s=window.__carnivalScene;const l=s._field.lanes;return {playBottom:playBottom(),top:l.top,bottom:l.bottom,view:{top:view.top,h:view.height}}})()`);
  const floorY = info.bottom; const line = info.playBottom; const top = info.top;
  console.log('lanes', info);
  const seen = new Map(); let nearSamples = 0, total = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < SECS * 1000) {
    const list = await pg.ev(`window.__carnivalScene._fire.host.hittables().filter(h=>h.kind==='target').map(h=>({id:String(h.id),y:h.y,r:h.r,k:h.ref&&h.ref.def?h.ref.def.id:''}))`);
    for (const h of list) { total++; const key = h.k || h.id; const e = seen.get(key) ?? { maxY: -1e9, n: 0 }; e.maxY = Math.max(e.maxY, h.y); e.n++; seen.set(key, e); if (h.y > floorY + 6) nearSamples++; }
    await sleep(250);
  }
  const share = (y) => ((line - y) / (line - top)).toFixed(2);
  console.log('floor y', floorY.toFixed(0), 'play line', line.toFixed(0), 'top', top.toFixed(0));
  console.log('samples', total, 'nearer than floor+6px:', nearSamples);
  for (const [k, e] of [...seen].sort((a, b) => b[1].maxY - a[1].maxY)) console.log(k.padEnd(22), 'nearest y', e.maxY.toFixed(0), 'depth share', share(e.maxY), 'samples', e.n);
  // Chest frames.
  await pg.ev(`window.__clarity && window.__clarity.chest()`);
  for (let i = 0; i < 6; i++) { await sleep(1100); await pg.shot(join(root, 'reports', `nearfloor-${TAG}-chest-${i}.jpg`)); }
  console.log('errors', pg.errors);
});

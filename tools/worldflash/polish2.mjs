/** Looks for the second polish pass (headless Chrome, takes .claude/chrome.lock): node tools/worldflash/polish2.mjs <port> <out dir> <edges|big|loot|flat|stills> [places] [url-extra]
 *  edges: the eye held hard over each way; big: every big surprise in turn; loot: the cup and the crown; flat: the gang with no 3D; stills: a rig's still and splat as pictures (IDS=art:rig,...). */
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { withBrowser, openPage, sleep, waitFor } from '../freeaim/cdp.mjs';

const [port, out, mode, list = '', extra = ''] = [Number(process.argv[2]), ...process.argv.slice(3)];
const ALL = 'garden,kitchen,workshop,toyshop,funfair,disco,bowling,office,stadium';
const phone = { w: Number(process.env.W ?? 390), h: Number(process.env.H ?? 844), scale: 1, touch: true };
mkdirSync(out, { recursive: true });
await withBrowser('p2', port, async (browser) => {
  for (const place of (list || ALL).split(',')) {
    const page = await openPage(browser, phone, `http://localhost:${port}/?verb=carnival&place=${place}${extra}`);
    const { ev, shot } = page;
    const S = 'window.__carnivalScene';
    await sleep(mode === 'edges' ? 5000 : 9000);
    if (mode === 'edges') {
      for (const [n, x] of [['l', -1], ['r', 1]]) {
        await ev(`window.__stage3d.hold = { x: ${x}, y: 0, dolly: 0 }`);
        await sleep(700);
        await shot(join(out, `${place}-${n}.jpg`));
      }
    } else if (mode === 'big') {
      const n = await ev(`window.__bigSurprise._roster.length`);
      for (let i = 0; i < n; i++) {
        const file = await ev(`(async () => {
          const d = window.__bigSurprise, e = d._roster[${i}];
          const { loadPictures } = await import('/src/utils/onDemandArt.ts');
          await new Promise((r) => loadPictures(d._scene, [{ key: 'surp_big_' + e.file, path: 'sprites/visitors/' + e.file + '.webp' }], r));
          d._cur?.destroy?.(); d._cur = null; d.update = (dt) => d._cur?.update(dt); d.start(e); return e.file; })()`);
        await waitFor(() => ev(`(() => { const a = window.__bigSurprise._cur?.at; return !!a && Math.abs(a.x - 640) < 130; })()`), 15000, file).catch(() => console.log('never came', place, file));
        await shot(join(out, `${place}-${file}.jpg`));
        await ev(`(() => { const d = window.__bigSurprise; d._cur?.destroy?.(); d._cur = null; })()`);
      }
    } else if (mode === 'loot' || mode === 'flat') {
      const ids = mode === 'loot' ? ['trophy', 'crown'] : (process.env.IDS ?? 'gang_st_ball').split(',');
      for (const id of ids) {
        await ev(`${S}.debug().spawn('${id}')`);
        await sleep(900);
        await shot(join(out, `${place}-${id}.jpg`));
      }
    } else if (mode === 'stills') {
      for (const pair of (process.env.IDS ?? '').split(',')) {
        const [art, rig] = pair.split(':');
        const ask = `(async () => (await import('/src/r3d/creatures/portraits/stillSeam.ts')).stillOfPicture('${art}', 'still'))()`;
        await waitFor(async () => typeof (await ev(ask)) !== 'string', 60000, rig);
        for (const [pose, name] of [['still', rig], ['splat', `${rig}_flung`]]) {
          const png = await ev(`(async () => {
            const a = (await import('/src/r3d/creatures/portraits/stillSeam.ts')).stillOfPicture('${art}', '${pose}');
            const f = ${S}.textures.getFrame(a.key, a.frame);
            const c = document.createElement('canvas'); c.width = f.cutWidth; c.height = f.cutHeight;
            c.getContext('2d').drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight);
            return c.toDataURL('image/png').split(',')[1]; })()`);
          writeFileSync(join(out, `${name}.png`), Buffer.from(png, 'base64'));
        }
      }
    }
    console.log(place, 'errors', page.errors);
    await page.close();
  }
});

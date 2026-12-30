/**
 * Contrast capture (headless Chrome, takes .claude/chrome.lock): stands each Garden creature, still, at several play positions
 * and saves a frame with it (A) and the same frame without it (B), plus a manifest. `python3 tools/cast2/contrast.py <dir>` reads them.
 *   node tools/cast2/contrast-shots.mjs <port> <outdir> [phone|desk] [extra-query]
 */
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep } from '../freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5921);
const out = process.argv[3] ?? '/tmp/cast2-contrast';
const prof = process.argv[4] ?? 'phone';
const extra = process.argv[5] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
const IDS = (process.env.IDS ?? 'gang_crowling,gang_pip,gang_slug,gang_mole,gang_rat,gang_magpie,gang_wasp,gang_gnome,gang_snail,gang_sergeant,trophy,crown').split(',');
const POS = [[0.2, 0.4], [0.5, 0.33], [0.8, 0.45], [0.3, 0.66], [0.6, 0.6], [0.85, 0.75]];
mkdirSync(out, { recursive: true });
await withBrowser('cast2-contrast', port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, s } = page;
  await sleep(9000);
  // No waves, no boss: only what this tool stands there is on the field.
  await ev(`(() => { const sc = window.__carnivalScene; sc._director.update = () => ({ spawns: [], newWave: null, startBoss: false }); })()`);
  const shot = async (name) => {
    const r = await s('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(out, name), Buffer.from(r.data, 'base64'));
  };
  const clear = `(() => { const f = window.__carnivalScene._field; for (const t of f.list) t.destroy(); f.list.length = 0; })()`;
  const manifest = [];
  for (const id of IDS) {
    for (let pi = 0; pi < POS.length; pi++) {
      const [fx, fy] = POS[pi];
      await ev(clear);
      const info = await ev(`(() => { const sc = window.__carnivalScene; const f = sc._field; const b = f.bounds;
        const x = b.left + (b.right - b.left) * ${fx}, y = b.top + (b.bottom - b.top) * ${fy};
        const t = f.spawn('${id}', { speedScale: 0, hpScale: 1, at: { x, y } });
        if (!t) return null;
        const rect = sc.game.canvas.getBoundingClientRect(); const wv = sc.cameras.main.worldView;
        const kx = rect.width / wv.width, ky = rect.height / wv.height;
        return { sx: rect.left + (x - wv.x) * kx, sy: rect.top + (y - wv.y) * ky, size: t.size * kx, n: f.list.length, dbg: { x, y, wv: [wv.x, wv.y, wv.width, wv.height], rect: [rect.left, rect.top, rect.width, rect.height], b: [b.left, b.top, b.right, b.bottom] } }; })()`);
      if (!info) continue;
      await sleep(1100);
      const name = `${id}-${pi}`;
      await shot(`${name}-A.png`);
      await ev(clear);
      await sleep(350);
      await shot(`${name}-B.png`);
      manifest.push({ id, pos: pi, ...info, dpr: PROFILES[prof].scale, prof });
    }
  }
  writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
  console.log('shots', manifest.length, 'errors', page.errors.length);
  await page.close();
});

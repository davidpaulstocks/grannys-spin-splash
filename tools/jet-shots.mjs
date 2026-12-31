/** The jet over the map by hand (headless Chrome, takes .claude/chrome.lock): node tools/jet-shots.mjs <port> <phone|desk> <from> <to> <outdir> [late=0..1: the share of the flight at which the jet's picture arrives]
 *  Builds the fly-over over the running game and steps it, so a hop down the map and a slow connection can be looked at. */
import { join } from 'node:path';
import { mkdirSync, rmSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, sleep, waitFor } from './freeaim/cdp.mjs';

const [port, prof, from, to, out] = [Number(process.argv[2]), ...process.argv.slice(3, 7)];
const late = Number(process.argv[7] ?? 0);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await withBrowser('jet-' + prof, port, async (browser) => {
  const { ev, shot, errors } = await openPage(browser, PROFILES[prof], `http://localhost:${port}/?verb=carnival&place=garden`);
  await waitFor(() => ev('!!window.__carnivalScene?.debug && window.__carnivalScene.sys.isActive()'), 180000, 'the scene');
  await waitFor(() => ev('window.__carnivalScene.textures.exists("wheel_jet")'), 60000, 'the jet, fetched ahead');
  await ev(`(async () => {
    const [{ MapFlyover }, { queueFlightPanels }, { view }] = await Promise.all(['wheel/MapFlyover', 'wheel/flyPanels'].map((p) => import('/src/scenes/carnival/' + p + '.ts')).concat(import('/src/utils/view.ts')));
    const c = window.__carnivalScene;
    queueFlightPanels(c, '${from}', '${to}', view.width, view.height);
    if (!c.load.isLoading()) c.load.start();
    await new Promise((r) => setTimeout(r, 4000));
    if (${late}) { const img = c.textures.get('wheel_jet').getSourceImage(); window.__giveJet = () => c.textures.exists('wheel_jet') || c.textures.addImage('wheel_jet', img); window.fetch = () => new Promise(() => {}); c.textures.remove('wheel_jet'); }
    const f = (window.__fly = MapFlyover.tryMake(c, { left: view.left, right: view.right, top: view.top, bottom: view.bottom }, '${from}', '${to}', new Set(['garden'])));
    f.root.setDepth(99999); f.show(true);
  })()`);
  const seen = [];
  for (let i = 0; i <= 19; i++) {
    const k = i / 20;
    if (late && k >= late) await ev('window.__giveJet() && 1');
    seen.push(await ev(`(() => { const f = window.__fly; for (let n = 0; n < 6; n++) f.update(${k}, 16, ${k} * 2400); const p = f._plane.plane; return [${k}, p.visible, Math.round(p.angle)]; })()`));
    await sleep(80);
    await shot(join(out, `f${String(i).padStart(2, '0')}.jpg`));
  }
  console.log(JSON.stringify(seen), 'errors', JSON.stringify(errors));
});

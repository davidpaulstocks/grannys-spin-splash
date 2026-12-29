/** Gang look check (headless Chrome, takes .claude/chrome.lock): node tools/gang-shots.mjs <port> <tag> [phone|desk|tablet] [url-extra] */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5871);
const tag = process.argv[3] ?? 'gang';
const prof = process.argv[4] ?? 'desk';
const extra = process.argv[5] ?? '';
const F = `?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=garden${extra}`;
const IDS = process.env.BEFORE
  ? [
      'dust_bunny',
      'cat',
      'cupcake',
      'pigeon',
      'seagull',
      'balloon_dog',
      'bananas',
      'rubber_duck',
      'gnome',
      'sock_puppet',
    ]
  : [
      'gang_crowling',
      'gang_pip',
      'gang_slug',
      'gang_mole',
      'gang_rat',
      'gang_magpie',
      'gang_wasp',
      'gang_gnome',
      'gang_snail',
      'gang_sergeant',
    ];
mkdirSync(join(root, 'reports'), { recursive: true });
await withBrowser(tag, port, async (browser) => {
  const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/${F}`);
  const { ev, shot } = page;
  await sleep(4000);
  const out = (n) => join(root, 'reports', `${tag}-${prof}-${n}.jpg`);
  // 1) what the waves throw over ~40 s (ids only)
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const k = await ev('(window.__carnivalScene.debug().state().kinds||"")');
    for (const x of String(k).split(',')) if (x) seen.add(x.split(':')[0]);
    if (i === 6) await shot(out('wave-a'));
    if (i === 20) await shot(out('wave-b'));
    await sleep(1000);
  }
  console.log(prof, 'thrown ids', [...seen].join(' '));
  // 2) every gang member at once, then one struck
  for (const id of IDS) await ev(`window.__carnivalScene.debug().spawn('${id}')`);
  await sleep(1500);
  await shot(out('cast'));
  await ev(
    `(()=>{const l=window.__carnivalScene._field.list; for (const t of l) if (t.maxHp>1) t.noteHit();})()`,
  );
  await sleep(500);
  await shot(out('struck'));
  console.log(prof, 'gang', await ev('JSON.stringify(window.__gang && window.__gang())'));
  console.log(prof, 'errors', page.errors);
  await page.close();
});

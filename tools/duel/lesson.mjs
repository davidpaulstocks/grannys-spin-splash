/**
 * The duel's one lesson (package D7): a first-ever player's Garden boss shows the painted hand on his first gold throw and never again, in that fight, in the
 * next or after a reload. node tools/duel/lesson.mjs <out dir> [phone|desk] [port]. Real time; prints, for each throw, the frames the hand was on, its distance from the thing, and the world's slow motion.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openPage, PROFILES, sleep, waitFor, withBrowser } from '../freeaim/cdp.mjs';
const [out, who = 'phone', port = '5971'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const KEY = 'grannySpinSplash.save.v1';
const WATCH = `(async () => { const seam = await import('/src/scenes/carnival/duel/duelSeam.ts'), live = await import('/src/scenes/carnival/duel/goldLive.ts'); const w = window.__l = { throws: {} };
  const s = window.__carnivalScene; s.events.on('postupdate', () => { const f = seam.activeDuel(), g = live.goldThing()?.spot(); if (!f?.gold || !g) return; const id = f.question.id; const t = (w.throws[id] ??= { frames: 0, hand: 0, off: 0, slow: 0, t0: performance.now() }); t.frames++; t.ms = Math.round(performance.now() - t.t0);
    const hands = s.children.list.filter((o) => o.texture?.key === 'ui_hint_hand' && o.visible && o.alpha > 0.05); t.most = Math.max(t.most ?? 0, hands.length); t.two = (t.two ?? 0) + (hands.length > 1 ? 1 : 0); const hand = hands.find((o) => Math.hypot(o.x - g.x, o.y - g.y) < 60); if (hand?.visible && hand.alpha > 0.05) { t.hand++; t.off = Math.max(t.off, Math.round(Math.hypot(hand.x - g.x, hand.y - g.y))); } if (s.state.slowScale > 0) t.slow++; }); return true; })()`;
await withBrowser('duel-lesson', Number(port), async (b) => {
  const pg = await openPage(b, PROFILES[who], `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden`);
  for (const visit of ['first ever', 'after a reload']) {
    await waitFor(() => pg.ev('window.__carnivalScene?.debug().state().mode === "play"'), 120000, 'play');
    await sleep(2500);
    await pg.ev(WATCH);
    await pg.ev('window.__carnivalScene.debug().startBoss()');
    await waitFor(() => pg.ev('window.__carnivalScene._boss?.state === "fight"'), 60000, 'the fight');
    let shot = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < 22000) {
      const n = await pg.ev('Object.keys(__l.throws).length');
      if (n === 1 && shot < 5) await pg.shot(join(out, `lesson-${who}-${visit.split(' ')[0]}-${shot++}.jpg`));
      if (n >= 4) break;
      await sleep(120);
    }
    console.log(who, visit, JSON.stringify(await pg.ev('__l.throws')), 'kept in the save:', await pg.ev(`JSON.parse(localStorage.getItem('${KEY}') || '{}').teachDone`));
    await pg.ev('window.__carnivalScene = undefined');
    await pg.s('Page.reload', {});
  }
  if (pg.errors.length) console.log('errors', pg.errors.slice(0, 5));
  await pg.close();
});

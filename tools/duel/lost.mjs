#!/usr/bin/env node
/** A fight lost in real time by a player who only watches: the knock-out card, a press on it, the fight again, and the card left alone. node tools/duel/lost.mjs <out dir> [place] [phone|desk] [port] ['&instant=0'] (the game as it is retries at once with no card; '&instant=0' brings the card back). Prints when each came, Poki's order and page errors. */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, sleep, waitFor } from '../freeaim/cdp.mjs';
import { openPage, PROFILES } from '../load/cdp.mjs';
const [out, place = 'garden', who = 'phone', port = '5971', query = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const S = 'window.__carnivalScene', p = PROFILES[who];
await withBrowser('duel-lost', Number(port), async (b) => {
  const { ev, s, shot, errors, logs } = await openPage(b, p, `http://localhost:${port}/?verb=carnival&place=${place}${query}`);
  await waitFor(() => ev(`!!${S}?.debug && ${S}.sys.isActive()`), 180000, 'the scene');
  await sleep(4000);
  const tap = async (x, y) => {
    if (p.touch) { await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  await ev(`(async () => { window.__j = (await import('/src/scenes/carnival/jeopardy/jeopardyRuntime.ts').catch(() => null)); const w = (window.__p2 = []); const P = window.PokiSDK; for (const k of ['gameplayStart', 'gameplayStop']) { const f = P[k]; P[k] = (...a) => { w.push(k === 'gameplayStart' ? '+' : '-'); return f(...a); }; } })()`);
  await tap(p.w / 2, p.h * 0.3);
  await ev(`(() => { ${S}._director.phase = 'boss'; ${S}.debug().startBoss(); })()`);
  // Two teaching hands drawn at once: how many frames, and which (depth, where).
  await ev(`(() => { const h = (window.__hands = { frames: 0, two: 0, runs: {} }); const c = ${S}; c.events.on('postupdate', () => queueMicrotask(() => { h.frames++; const l = c.children.list.filter((o) => o.texture?.key === 'ui_hint_hand' && o.visible && o.alpha > 0.05); if (l.length > 1) { h.two++; const k = l.map((o) => o.depth).join('+'); h.runs[k] = (h.runs[k] ?? 0) + 1; } })); })()`);
  const t0 = Date.now(), card = () => ev(`!!window.__j?.activeJeopardy()?.ko.${query.includes('instant=0') ? 'cardUp' : 'active'}`), hearts = () => ev('window.__j?.activeJeopardy()?.health.hearts');
  for (const round of [1, 2]) {
    await waitFor(card, 60000, 'the knock-out');
    const up = Date.now();
    console.log(round, 'knocked out at', up - t0, 'ms');
    await shot(join(out, `lost-${who}-${round}-a.jpg`), 70); await sleep(700); await shot(join(out, `lost-${who}-${round}-b.jpg`), 70);
    if (round === 1) await tap(p.w / 2, p.h * 0.48);
    await waitFor(async () => !(await card()), 15000, 'the retry');
    console.log(round, round === 1 ? 'pressed:' : 'left alone:', 'gone after', Date.now() - up, 'ms, boss', await ev(`${S}._boss?.state ?? null`), 'hearts', await hearts());
    await sleep(1500); await shot(join(out, `lost-${who}-${round}-c.jpg`), 70);
  }
  console.log('hands', JSON.stringify(await ev('window.__hands')));
  console.log('poki', await ev('window.__p2.join("")'), 'errors', JSON.stringify(errors), JSON.stringify([...new Set(logs)].slice(0, 4)));
});

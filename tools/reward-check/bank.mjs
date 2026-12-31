#!/usr/bin/env node
/**
 * The bank over several worlds: a scripted player (src/dev/pftGatePlayer.ts: child, casual or strong) plays on from an empty save, the
 * game stepped by hand; prints a line a win: the gold as the world began, at the killing blow and with the win in it, the blaster's price,
 * what is left, and what the world earned as a multiple of the price. A dev server must be up on --port.
 *   node tools/reward-check/bank.mjs --port 5930 [--profile phone|desk] [--player casual] [--seconds 600] [--seed 1] [--save '{}'] [--query "&x=1"]
 */
import { withBrowser, sleep, waitFor, openPage, PROFILES } from '../load/cdp.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const port = Number(arg('port', 5930)), prof = arg('profile', 'phone'), player = arg('player', 'casual'), seconds = Number(arg('seconds', 600)), seed = Number(arg('seed', 1)), save = arg('save', '');
const READY = '!!window.__carnivalScene?.debug && window.__carnivalScene.sys.isActive()';

await withBrowser('bank', port, async (browser) => {
  const p = PROFILES[prof];
  const page = await openPage(browser, { ...p, scale: 1 }, `http://localhost:${port}/?verb=carnival${arg('query', '')}`);
  const { ev, s } = page;
  await waitFor(() => ev(READY), 180000, 'the scene');
  if (save) {
    // Put in as the page opens again: the scene going away banks its own counter over anything written now.
    const [key, raw] = await ev(`import('/src/systems/SaveManager.ts').then(({ saveManager: m }) => { const s = m.load(); m.save(s); const k = Object.keys(localStorage).find((q) => (localStorage.getItem(q) ?? '').includes('"unlockedGuns"')); return [k, JSON.stringify({ ...s, ...${save} })]; })`);
    await s('Page.addScriptToEvaluateOnNewDocument', { source: `if (!sessionStorage.getItem('bankSeeded')) { sessionStorage.setItem('bankSeeded', '1'); localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(raw)}); }` });
    await s('Page.reload');
    await sleep(1500);
    await waitFor(() => ev(READY), 180000, 'the scene');
  }
  await sleep(1500);
  await ev(`(() => { let a = ${seed} >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()`);
  await ev(`import('/src/dev/pftGatePlayer.ts').then((m) => { m.startGate(${JSON.stringify({ profile: player, touch: !!p.touch, seconds, seed })}); return true; })`);
  for (let i = 0; i < 3000 && !(await ev('window.__pftGateLog.done')); i++) await sleep(1000);
  const log = JSON.parse(await ev('JSON.stringify({ ...window.__pftGateLog, ticks: [] })'));
  console.log(`\n== ${prof} ${player} seed ${seed}, ${seconds} s, ${log.throws} throws`);
  let from = 0, first = log.trace[0]?.gold ?? 0;
  for (const l of log.shopLines) {
    const m = /^\[prize\] (\S+) start=(\d+) end=(\d+) price=(\d+) left=(\d+) bought=(\S+)/.exec(l.line);
    if (!m) continue;
    const [start, end, price, left] = m.slice(2, 6).map(Number);
    console.log(`${m[1].padEnd(12)} ${String(Math.round(l.t - from)).padStart(4)} s  began ${first}  play +${start - first}  win +${end - start}  price ${price}  earned x${((end - first) / price).toFixed(2)}  left ${left} (x${(left / price).toFixed(2)})  ${m[6]}`);
    from = l.t;
    const world = log.events.find((e) => e.what === 'world' && e.t > l.t);
    first = log.trace.find((k) => world && k.t >= world.t + 0.5)?.gold ?? left;
  }
  const last = log.trace.at(-1);
  console.log(`end: gold ${last?.gold}, worlds met ${[...new Set(log.events.filter((e) => e.what === 'world').map((e) => e.detail))].join(' ')}, retries/KOs ${log.events.filter((e) => e.what === 'ko').length}, errors ${JSON.stringify([...new Set([...log.errors, ...page.errors])])}`);
});
process.exit(0);

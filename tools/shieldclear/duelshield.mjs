/**
 * The duel's one shield, frame by frame. node tools/shieldclear/duelshield.mjs [phone|desk|both] [--port 5933]
 * Antarctica with ten friends freed. Real throws until it has cracked twice and burst; then a return knocks
 * it off, he is open, and it comes back. Packages not yet on the branch are stood in for by bare parts put into the seam from here.
 * Frames go to reports/duel-d3-<profile>-<name>.jpg; prints his health and what the fight said.
 */
import { join } from 'node:path';
import { withBrowser, openPage, PROFILES, sleep, root, waitFor } from '../freeaim/cdp.mjs';
const argv = process.argv.slice(2);
const at = argv.indexOf('--port');
const PORT = at >= 0 ? Number(argv[at + 1]) : 5933;
const which = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'both';
const KEY = 'grannySpinSplash.save.v1';
const FREED = ['garden', 'kitchen', 'workshop', 'toyshop', 'funfair', 'haunted', 'sea', 'disco', 'wildwest', 'speedboat'];
const run = async (b, prof) => {
  const p = PROFILES[prof];
  console.log('==', prof);
  const pg = await openPage(b, p, `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=antarctica`);
  await pg.ev(`(() => { const s = JSON.parse(localStorage.getItem('${KEY}') || '{}'); s.hasPlayed = true; s.carnivalFreed = Object.fromEntries(${JSON.stringify(FREED)}.map((f) => [f, 3])); delete s.carnivalLineup; localStorage.setItem('${KEY}', JSON.stringify(s)); })()`);
  await pg.ev('window.__carnivalScene = undefined');
  await pg.s('Page.reload', {});
  await waitFor(() => pg.ev('!!window.__carnivalScene && window.__carnivalScene.debug().state().mode === "play"'), 120000, 'play');
  await sleep(3000);
  const stood = await pg.ev(`(async () => { const { duelSeam: d, activeDuel } = await import('/src/scenes/carnival/duel/duelSeam.ts'); await import('/src/scenes/carnival/duel/duelParts.ts');
    const w = window.__w = { ev: [], hurt: 0, live: activeDuel, hold: true }; const bare = () => ({}); const stood = [!d.returns, !d.window];
    d.returns ??= bare; d.window ??= bare; d.dressing = (h, f) => ({ on: (e) => { const s = e.type === 'shield' ? 'shield ' + e.change + ' ' + e.cracks : e.type; w.ev.push(s + ' hp' + h.boss.hp.toFixed(2)); if (w.want === s.replace(/ \\d$/, '') && !w.got) { w.got = s; h.h.scene.game.loop.sleep(); } } });
    window.__carnivalScene.debug().startBoss(); return stood; })()`);
  await waitFor(() => pg.ev('window.__carnivalScene._boss?.state === "fight" && !!window.__w.live()'), 30000, 'the duel');
  // The question waits while the shield is thrown at: his rests are held.
  await pg.ev(`(() => { const w = window.__w, b = window.__carnivalScene._boss, f = w.live(); const step = f.step.bind(f); f.step = (dt) => (w.hold && f.state.beat === 'rest' ? 0 : step(dt)); const on = b.dmg.onHit.bind(b.dmg); b.dmg.onHit = (...a) => { w.hurt++; on(...a); }; })()`);
  await sleep(700);
  const shot = (n) => pg.shot(join(root, 'reports', `duel-d3-${prof}-${n}.jpg`));
  const step = (ms) => pg.ev(`(() => { const g = window.__carnivalScene.game; let t = window.__t ??= performance.now(); for (let d = ${ms}; d > 0; d -= 16.67) { t += 16.67; g.step(t, 16.67); } window.__t = t; })()`);
  const wake = () => pg.ev('window.__t = undefined; window.__carnivalScene.game.loop.wake()');
  const say = async (n) => console.log(n, JSON.stringify(await pg.ev('(() => { const w = window.__w, f = w.live(), b = window.__carnivalScene._boss; return { hp: b.hp, max: b.maxHp, stage: f?.stage, shield: f?.state.shield, beat: f?.state.beat, hurt: w.hurt, ev: w.ev.slice(-6) }; })()')));
  const press = async () => {
    const st = await pg.ev(`(() => { const s = window.__carnivalScene, a = s._boss.weakNow(), v = s.cameras.main.worldView, r = s.game.canvas.getBoundingClientRect(); return { x: r.left + (a.x - v.x) / v.width * r.width, y: r.top + (a.y - v.y) / v.height * r.height }; })()`);
    if (p.touch) {
      await pg.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [st] });
      await pg.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await pg.s('Input.dispatchMouseEvent', { type, ...st, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  };
  const until = async (want, act) => {
    await pg.ev(`window.__w.got = null; window.__w.want = '${want}'`);
    for (let i = 0; i < 40; i++) {
      await act?.();
      for (let k = 0; k < 12; k++) { if (await pg.ev('!!window.__w.got')) { await pg.ev('window.__w.want = null'); return i + 1; } await sleep(60); }
    }
    throw new Error('never: ' + want);
  };
  console.log('stood in for returns, window:', stood);
  await say('start');
  await shot('0-whole');
  for (const [n, want] of [['1-crack', 'shield crack'], ['2-crack', 'shield crack'], ['3-broken', 'shield broken']]) {
    console.log(want, 'after throws', await until(want, press));
    await step(60);
    await shot(n + '-a');
    await step(170);
    await shot(n + '-b');
    await step(500);
    await say(n);
    await shot(n + '-c');
    await wake();
  }
  // A throw now reaches him.
  await until('hit', press);
  await step(60);
  await shot('4-hit');
  await say('hit');
  await wake();
  // A fresh shield, a question answered, and it is knocked off.
  await pg.ev('window.__w.live().cancel(0); window.__w.hold = false');
  await until('flight');
  await wake();
  await pg.ev('window.__w.live().answer()');
  await until('open');
  await step(200);
  await shot('5-knocked');
  await step(900);
  await shot('6-open');
  await say('open');
  await wake();
  await until('shield up');
  await step(180);
  await shot('7-back');
  await step(600);
  await shot('8-up');
  await say('up');
  // While he dives at Granny his shield must not hang in the air.
  await wake();
  const dive = await pg.ev(`(async () => { const s = window.__carnivalScene, b = s._boss, o = { frames: 0, dives: 0, hanging: 0 }; const { shieldLive } = await import('/src/scenes/carnival/skill/shieldLive.ts'); const f = () => { const t = b.target, d = Math.hypot(t.image.x - t.x, t.image.y - t.y); o.frames++; if (d > t.size * 0.3) { o.dives++; if (shieldLive.now?._img.visible && shieldLive.now._mode === 'held') o.hanging++; } }; s.events.on('postupdate', f); const big = Object.values(b.atk).find((v) => v && typeof v.due === 'function' && typeof v.start === 'function'); o.forced = !!big; big?.start('lunge', 0); await new Promise((r) => setTimeout(r, 6000)); s.events.off('postupdate', f); return o; })()`);
  console.log('dive', JSON.stringify(dive));
  console.log('errors', pg.errors, JSON.stringify(await pg.ev('window.__w.ev')));
  await pg.close();
};
// Another helper may take the browser between our look and our turn: ask again.
for (let i = 0; ; i++) {
  try {
    await withBrowser('duelshield', PORT, async (b) => { for (const q of which === 'both' ? ['phone', 'desk'] : [which]) await run(b, q); });
    break;
  } catch (e) { if (e.code !== 'EEXIST' || i > 50) throw e; }
}

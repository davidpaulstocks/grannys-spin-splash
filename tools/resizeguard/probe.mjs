/**
 * What a collapsed frame, a real turn and a lost drawing context do to the Carnival. node tools/resizeguard/probe.mjs <port> <outdir> <case> [extra query]
 * case: resize (Poki's 352x1 and back, then a real turn), lose (WEBGL_lose_context on every canvas, given back after 1 s),
 * overlay (only the 3D layers' own canvases), gone (never given back: the page should reload), paused (lost behind the pause screen), win (lost in a won round's wrap-up). Starts the dev server if <port> is not up.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser, openPage, sleep, waitFor } from '../freeaim/cdp.mjs';

const [port, out, kase] = [Number(process.argv[2] ?? 5893), process.argv[3] ?? '.', process.argv[4] ?? 'resize'];
const extra = process.argv[5] ?? '';
mkdirSync(out, { recursive: true });
const url = `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=wheel:off&place=garden${extra}`;
const STATE = `(()=>{const s=window.__carnivalScene,g=s.game,st=s.state;return {run:window.__runs,active:s.sys.isActive(),place:s._placeId,mode:st.mode,round:st.round,
 wave:s._director?.wave,boss:s.debug().state().boss,kills:st.kills,gold:Math.round(st.gold),frame:g.loop.frame,size:g.canvas.width+'x'+g.canvas.height,lost:!!g.renderer.contextLost,
 cover:!!document.getElementById('screen-cover'),canvases:[...document.querySelectorAll('canvas')].map(c=>(c===g.canvas?'game':'z'+c.style.zIndex)+':'+c.style.display+':'+c.style.visibility),
 r3d:window.__r3dPerf?.().why,stage:window.__dioramaPerf?.().why}})()`;
const HOOK = `(()=>{window.__runs=0;const s=window.__carnivalScene;s.events.on('create',()=>window.__runs++);window.__mark=Math.random();
 const n=HTMLCanvasElement.prototype.getContext;window.__lose=(who)=>{const g=s.game.canvas;window.__ext=[...document.querySelectorAll('canvas')].filter(c=>who==='all'||c!==g).map(c=>n.call(c,'webgl2')||n.call(c,'webgl')).filter(Boolean).map(c=>c.getExtension('WEBGL_lose_context'));window.__ext.forEach(e=>e.loseContext());return window.__ext.length};
 window.__give=()=>window.__ext.forEach(e=>{try{e.restoreContext()}catch(x){console.warn(String(x))}});})()`;

await withBrowser('resizeguard', port, async (browser) => {
  const logs = [];
  browser.on((d) => { if (d.method === 'Runtime.consoleAPICalled') logs.push(`${d.params.type}: ${d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 220)}`); });
  const page = await openPage(browser, { w: 384, h: 789, scale: 2, touch: true }, url);
  const { s, ev, shot } = page;
  const size = (w, h) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  const look = async (name) => { await shot(join(out, `${kase}_${name}.jpg`)); console.log(name, JSON.stringify(await ev(STATE))); };
  await sleep(9000);
  await ev(HOOK);
  await look('0_before');
  if (kase === 'resize') {
    await ev('window.__carnivalScene.debug().startBoss()');
    await sleep(5000);
    await look('1_boss');
    await size(352, 1); await sleep(2500); console.log('collapsed', JSON.stringify(await ev(STATE)));
    await size(384, 707); await sleep(300); await size(384, 789); await sleep(2500);
    await look('2_back');
    await size(352, 1); await sleep(300); await size(384, 300); await sleep(120); await size(384, 789); await sleep(1500);
    await look('3_back_by_steps');
    await size(789, 384); await sleep(6000);
    await look('4_turned');
    await size(384, 789); await sleep(6000);
    await look('5_turned_back');
  } else {
    if (kase === 'paused') { await s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await s('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(800); await look('0_paused'); }
    if (kase === 'win') { await ev('window.__carnivalScene._endRound(true)'); await sleep(600); }
    console.log('contexts lost', await ev(`window.__lose('${kase === 'overlay' ? 'others' : 'all'}')`));
    await sleep(700); await look('1_lost');
    if (kase === 'gone') {
      const mark = await ev('window.__mark');
      await waitFor(async () => (await ev('window.__mark')) !== mark, 20000, 'the reload').then(() => console.log('reloaded'), (e) => console.log(String(e)));
      await sleep(12000); await look('2_after');
    } else {
      await ev('window.__give()');
      for (const t of [1500, 4000, 5000]) { await sleep(t); await look(`2_after_${t}`); }
      if (kase === 'paused') { await ev("(()=>{const g=window.__carnivalScene.game;const p=g.scene.getScene('PauseScene');p._resume?.();p.resume?.()})()"); await sleep(4000); await look('3_resumed'); }
      if (kase === 'win') { await sleep(9000); await look('3_next'); }
      const a = await ev('window.__carnivalScene.game.loop.frame'); await sleep(1000);
      console.log('frames in 1 s', (await ev('window.__carnivalScene.game.loop.frame')) - a);
    }
  }
  console.log('errors', JSON.stringify(page.errors));
  console.log(logs.filter((l) => /context|r3d|lean|diorama|error|loop guard|exception/i.test(l)).slice(-40).join('\n'));
});

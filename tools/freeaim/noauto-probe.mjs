/** No-auto-throw probe: node tools/freeaim/noauto-probe.mjs [desk|phone] [--port N] [--seconds N]. Reports throws made with no deliberate input. */
import { withBrowser, openPage, PROFILES, sleep, waitFor } from './cdp.mjs';
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prof = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'desk';
const PORT = Number(flag('port', 5393)); const SECONDS = Number(flag('seconds', 30));
const url = `http://localhost:${PORT}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on&arm=depthfire:on&depthfull=1&place=sea`;
await withBrowser('noauto', PORT, async (b) => {
  const pg = await openPage(b, PROFILES[prof], url);
  await waitFor(() => pg.ev('!!(window.__carnivalScene && window.__carnivalScene._fire && window.__carnivalScene.debug().state().mode === "play")'), 120000, 'play');
  const shots = () => pg.ev('window.__carnivalScene._fire.shots');
  const m = (type, x, y, extra = {}) => pg.s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...extra });
  const t = (type, pts) => pg.s('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const W = PROFILES[prof].w, H = PROFILES[prof].h;
  const report = async (name, s0) => console.log(prof, name, 'throws:', (await shots()) - s0);
  let s0 = await shots();
  await sleep(SECONDS * 1000); await report('idle ' + SECONDS + 's', s0);
  if (prof === 'desk') {
    s0 = await shots(); await m('mouseMoved', W / 2, H / 3); await sleep(5000); await report('hover only 5s', s0);
    // press, release outside canvas
    s0 = await shots(); await m('mouseMoved', W / 2, H / 3); await m('mousePressed', W / 2, H / 3); await m('mouseMoved', W + 50, H / 3, { buttons: 1 }); await m('mouseReleased', W + 50, H / 3); await sleep(4000); await report('press then release outside (4s after)', s0);
    s0 = await shots(); await m('mouseMoved', W / 2, H / 3); await m('mousePressed', W / 2, H / 3); await sleep(300); await pg.ev('window.dispatchEvent(new Event("blur"))'); await m('mouseReleased', W / 2, H / 3); await sleep(4000); await report('hold, blur, release (4s after)', s0);
    s0 = await shots(); await m('mouseMoved', W / 2, H / 3); await m('mousePressed', W / 2, H / 3); await sleep(300); await pg.ev('document.dispatchEvent(new PointerEvent("pointercancel",{pointerId:1,pointerType:"mouse"}))'); await sleep(4000); await report('hold, pointercancel (still down)', s0);
    await m('mouseReleased', W / 2, H / 3);
  } else {
    s0 = await shots(); await t('touchStart', [{ x: W / 2, y: H * 0.8, id: 1 }]); await t('touchCancel', []); await sleep(4000); await report('touch then cancel', s0);
    s0 = await shots(); await t('touchStart', [{ x: W / 2, y: H * 0.8, id: 1 }]); await sleep(4000); await report('touch held 4s', s0); await t('touchEnd', []);
  }
  console.log('errors', pg.errors);
  await pg.close();
});

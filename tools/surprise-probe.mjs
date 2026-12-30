import { withBrowser, openPage, sleep } from './freeaim/cdp.mjs';
const place = process.argv[2] ?? 'toyshop';
await withBrowser('surp-probe', 5881, async (browser) => {
  const page = await openPage(browser, { w: 390, h: 844, scale: 2, touch: true }, `http://localhost:5881/?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=${place}`);
  const { ev } = page;
  await sleep(8000);
  console.log(await ev(`(()=>{const d=window.__bigSurprise;return JSON.stringify({m:d._moment(),f:d._facts(),other:d._otherBusy(),ready:d._ready,next:d._next&&d._next.file,open:d.clock.openMs})})()`));
  await page.close();
});

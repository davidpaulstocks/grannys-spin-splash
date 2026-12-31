/** The wheel in the real win: node tools/spin-flow.mjs <port> <phone|desk> <outdir>. A stand-in Big Win calls the round's end 2.1 s in; the wheel must come with no freed beat, and the next world must begin. Runs: with no reveal (the flight there was before), with a stand-in reveal, with no Big Win at all, and with ?reward2=0. */
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { withBrowser, openPage, PROFILES, root, sleep, waitFor } from './freeaim/cdp.mjs';

const port = Number(process.argv[2] ?? 5877);
const prof = process.argv[3] ?? 'phone';
const out = process.argv[4] ?? join(root, 'reports', '_spin');
mkdirSync(out, { recursive: true });
const S = 'window.__carnivalScene';
await withBrowser('spinflow-' + prof, port, async (browser) => {
  for (const [name, o] of Object.entries({
    flight: { big: true },
    reveal: { big: true, reveal: true },
    nobig: {},
    old: { off: true },
  })) {
    const page = await openPage(browser, PROFILES[prof], `http://localhost:${port}/?verb=carnival&r3d=1&diorama=1&creatures3d=1&arm=hud:lean&arm=depth:on${o.off ? '&reward2=0&arm=wheel:on' : ''}`);
    const { ev, shot } = page;
    await sleep(6000);
    await ev(`(async()=>{const m=await import('/src/scenes/carnival/reward/rewardSeam.ts');const c=await import('/src/scenes/carnival/reward/rewardClock.ts');
      const sc=${S};window.__t0=performance.now();window.__log=[];
      m.rewardSeam.reveal=${!!o.reveal}?((ctx,done)=>{window.__log.push(['reveal',ctx.choice.id,JSON.stringify(ctx.card),Math.round(performance.now()-window.__t0)]);setTimeout(done,700);return true}):null;
      if(${!!o.big}){m.rewardSeam.bigWin=(h,done)=>{setTimeout(done,2100);return true};
        m.startBigWin({win:{placeId:sc._placeId,first:true,clock:new c.RewardClock()}},()=>sc._endRound(true));}
      else sc._endRound(true);})()`);
    const from = await ev(`${S}._placeId`);
    const seen = [];
    const t0 = Date.now();
    let last = '';
    let n = 0;
    while (Date.now() - t0 < 20000) {
      const v = await ev(`(()=>{const sc=${S};const w=sc._freed;const e=w?._p?.card?.earned;return {place:sc._placeId,active:!!w?.active,t:Math.round(w?._c?.t??0),beat:e?.run?.beat??null,open:e?.open??null,ms:Math.round(performance.now()-window.__t0)}})()`);
      const key = `${v.place}/${v.active}/${v.beat}/${v.open}`;
      if (key !== last) { seen.push({ ...v }); last = key; }
      if (n % 3 === 0) await shot(join(out, `${prof}-flow-${name}-${String(n / 3).padStart(2, '0')}.jpg`));
      n++;
      if (v.place !== from) break;
      await sleep(60);
    }
    await waitFor(() => ev(`${S}.debug().state().mode`), 20000, 'the next world');
    await sleep(1500);
    await shot(join(out, `${prof}-flow-${name}-zz.jpg`));
    console.log(name, '\n ', seen.map((v) => JSON.stringify(v)).join('\n  '), '\n ', JSON.stringify(await ev('window.__log')), 'errors', JSON.stringify(page.errors));
    await page.close();
  }
});

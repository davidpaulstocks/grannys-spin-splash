/**
 * The two modelled villains in play, frame by frame at 390x844 (docs/BOSS3D_B_2026-12-30.md), for the combat-feel capture:
 *   CF_OUT=<dir> CF_NOLOCK=1 node tools/combatfeel/cap.mjs 0 toyshop "&verb=carnival&r3d=1&diorama=1&creatures3d=1&place=toyshop" "" --plan=tools/r3d/rig/boss-b-plan.mjs
 * then tools/r3d/rig/boss-b-sheet.py. Scenes: open, land, idle, wind (one attack), gloat, hit, blow.
 */
export default async function plan({ cap, ev, mark, tapAt }) {
  const boss = () => ev('window.__cap.boss()');
  const well = () => ev('(() => { const b = window.__carnivalScene._boss; if (!b || b.state !== "fight") return false; try { const c = b.dmg.pace.stand._clock; c._next = 99; c.left = 0; } catch (e) {} b.hp = b.maxHp; return true; })()');
  const pose = () => ev('(() => { const t = window.__carnivalScene._boss?.target; return t ? { key: t.image.texture.key, tell: t.tell, x: t.x, y: t.y, size: t.size, baked: window.__rigged?.baked(), rigged: window.__rigged?.shown() } : null; })()');
  await cap('open', 420, 14, 'the cold open');
  await ev('window.__carnivalScene.debug().startBoss(); true');
  for (let i = 0; i < 900; i += 6) { await cap('land', 6, 6, 'he arrives'); if ((await boss())?.state === 'fight') break; }
  await well();
  await cap('idle', 48, 6, 'idle');
  await mark('idle', 'pose', await pose());
  for (let n = 0; n < 2; n++) {
    for (let i = 0; i < 600 && !(await pose())?.tell; i += 2) await cap(`wait${n}`, 2, 30, 'waiting for his attack');
    await mark(`wind${n}`, 'pose', await pose());
    await cap(`wind${n}`, 100, 2, 'one attack');
    await well();
  }
  await ev('window.__carnivalScene._boss.dmg.laugh(1300); true');
  await cap('gloat', 60, 4, 'he gloats');
  let b = null;
  // A thing he has thrown may take the throw: tried again until his health drops.
  for (let k = 0; k < 6; k++) {
    for (let i = 0; i < 400 && !(await boss()).vul; i += 6) await cap('wait9', 6, 30, 'waiting');
    await well();
    b = await boss();
    await cap(`hit${k}`, 2, 1, 'before');
    await tapAt(`hit${k}`, { x: b.weakCss.x, y: b.weakCss.y + 10 }, 90, 'a hit');
    const after = await boss();
    await mark(`hit${k}`, 'after', { b: after });
    if (after.hp < after.max - 0.5) break;
  }
  await ev('(() => { const b = window.__carnivalScene._boss; b.hp = b.maxHp * 0.2; return true; })()');
  await cap('worn', 90, 9, 'nearly beaten');
  for (let k = 0; k < 5; k++) {
    await ev('(() => { const b = window.__carnivalScene._boss; try { const c = b.dmg.pace.stand._clock; c._next = 99; c.left = 0; } catch (e) {} b.hp = 0.25; return true; })()');
    for (let i = 0; i < 300 && !(await boss()).vul; i += 6) await cap('wait8', 6, 30, 'waiting');
    b = await boss();
    await tapAt(`blow${k}`, { x: b.weakCss.x, y: b.weakCss.y + 10 }, 60, 'the last blow');
    const s = (await boss())?.state;
    if (s !== 'fight') { await mark(`blow${k}`, 'beaten', { s }); await cap(`blow${k}`, 260, 4, 'he falls'); break; }
  }
}

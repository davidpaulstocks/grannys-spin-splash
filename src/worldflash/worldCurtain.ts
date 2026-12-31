/**
 * The cover between two worlds when the next one stands on the 3D stage. The scene restarts and its painted
 * backdrop would be on screen for the half second the stage takes to build; this paper card with the world's name
 * (plain DOM over the game, like the loading screen) is raised at the restart and fades away once the stage has
 * been drawn and faded in, or after a cap. A world with no stage never gets it.
 */

import { dioramaWanted, stageShown } from '../r3d/diorama/dioramaFlag';
import { r3dAvailable } from '../r3d/r3dFlag';
import { WORLD_DEFS } from '../entities/world/world.data';
import { polish2On } from '../polish2/polish2';
import { featureOn } from '../systems/featureSwitch';
import { changeUnder } from './stageCurtain';
import { curtainMayGo, curtainWanted } from './worldCurtainRules';
import { WORLDFLASH, WORLDFLASH_ON } from './worldflash.data';

const ID = 'world-curtain';
let up: HTMLElement | null = null;

const nameOf = (id: string): string =>
  WORLD_DEFS.find((w) => w.id === id)?.name ?? id.charAt(0).toUpperCase() + id.slice(1);

function build(name: string): HTMLElement {
  const el = document.createElement('div');
  el.id = ID;
  const s = el.style;
  s.cssText = `position:fixed;inset:0;z-index:${WORLDFLASH.zIndex};pointer-events:none;display:flex;align-items:center;justify-content:center;background:${WORLDFLASH.paper};opacity:1;transition:opacity ${WORLDFLASH.fadeMs}ms ease-out;`;
  const card = document.createElement('div');
  card.textContent = name;
  card.style.cssText = `font-family:Fredoka,sans-serif;font-weight:700;font-size:min(11vw,56px);color:${WORLDFLASH.ink};background:#fff8;border:4px solid ${WORLDFLASH.ink};border-radius:999px;padding:.35em 1em;box-shadow:0 6px 0 ${WORLDFLASH.pink};`;
  el.appendChild(card);
  return el;
}

/** Whether the change of world wears the theatre curtain (`stageCurtain.ts`), not this card. */
export const stageCurtainOn = (): boolean =>
  polish2On('curtain') && featureOn('worldflash', WORLDFLASH_ON) && r3dAvailable();

/** Raises the cover for a change to `nextId` if that world is on the stage; call it as the scene restarts. */
export function raiseWorldCurtain(nextId: string | null | undefined): void {
  if (!nextId || typeof document === 'undefined') return;
  if (stageCurtainOn()) return changeUnder(nextId);
  const wanted = curtainWanted(
    featureOn('worldflash', WORLDFLASH_ON) && r3dAvailable(),
    dioramaWanted(nextId),
  );
  if (!wanted) return;
  up?.remove();
  const el = (up = build(nameOf(nextId)));
  document.body.appendChild(el);
  const t0 = performance.now();
  let sawLow = false;
  const tick = (): void => {
    if (up !== el) return;
    if (stageShown.share < 0.5) sawLow = true;
    if (curtainMayGo(performance.now() - t0, sawLow, stageShown.share)) {
      el.style.opacity = '0';
      window.setTimeout(() => {
        el.remove();
        if (up === el) up = null;
      }, WORLDFLASH.fadeMs + 40);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

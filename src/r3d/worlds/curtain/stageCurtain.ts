/**
 * The theatre curtain over a change of world whose next place stands on the 3D stage: it draws shut as the map card
 * is flown into, the scene is changed and the new stage and its first bodies are stood up behind it, and it parts on
 * a finished picture. Plain DOM moved by the browser's compositor, so it stays smooth while the page is busy. The new
 * scene stands still under it (its opening begins as the curtain parts). When each step happens is `stageCurtainRules.ts`.
 */

import { lookPhase } from '../../../looklock/lookLock';
import type Phaser from 'phaser';

import { lookHoldOn } from '../../../slowfight/lookHold';
import { WORLD_DEFS } from '../../../entities/world/world.data';
import { dioramaWanted, stageShown } from '../../diorama/dioramaFlag';
import { paintHalf, paintPelmet, paintPlaque } from './curtainArt';
import { CURTAIN, CURTAIN_LOOK } from './stageCurtain.data';
import { closeMs, curtainReady, newCalm } from './stageCurtainRules';

interface Up {
  readonly el: HTMLElement;
  readonly next: string;
  readonly halves: readonly [HTMLElement, HTMLElement];
  readonly pelmet: HTMLElement;
  readonly plaque: HTMLElement;
  /** The scene has changed (or is changing) under it: it may part when all is ready. */
  armed: boolean;
  parting: boolean;
}

let made: Up | null = null;
let up: Up | null = null;

const nameOf = (id: string): string => WORLD_DEFS.find((w) => w.id === id)?.name ?? id;

function part(css: string): HTMLElement {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;will-change:transform;${css}`;
  return el;
}

const HALF = `top:0;bottom:0;width:${CURTAIN.half * 100}%;background:${CURTAIN_LOOK.velvet};`;
/** Gathered at its side of the stage, just out of sight. */
const ASIDE = { l: 'translateX(-42%) scaleX(.4)', r: 'translateX(42%) scaleX(.4)' } as const;

/** Lays a drawing over the plain cloth of `el`. */
function wear(el: HTMLElement, c: HTMLCanvasElement, flip = false): void {
  c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;${flip ? 'transform:scaleX(-1);' : ''}`;
  el.appendChild(c);
}

function build(next: string): Up {
  const el = document.createElement('div');
  el.id = 'world-curtain';
  el.style.cssText = `position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:${CURTAIN.zIndex};`;
  const l = part(`${HALF}left:0;transform-origin:0 50%;transform:${ASIDE.l};`);
  const r = part(`${HALF}right:0;transform-origin:100% 50%;transform:${ASIDE.r};`);
  const pelmet = part(`left:0;right:0;top:0;height:${CURTAIN.pelmet * 100}%;transform:translateY(-130%);`);
  const plaque = part('left:50%;top:0;transform:translate(-50%,-140%);');
  const [w, h] = [window.innerWidth, window.innerHeight];
  wear(l, paintHalf(w * CURTAIN.half, h));
  wear(r, paintHalf(w * CURTAIN.half, h), true);
  wear(pelmet, paintPelmet(w, h * CURTAIN.pelmet));
  const p = paintPlaque(nameOf(next), Math.min(w * 0.88, 620), h * CURTAIN.cord);
  p.canvas.style.cssText = `display:block;width:${p.w}px;height:${p.h}px;`;
  plaque.appendChild(p.canvas);
  el.append(l, r, plaque, pelmet);
  return { el, next, halves: [l, r], pelmet, plaque, armed: false, parting: false };
}

const take = (next: string): Up => {
  const own = made?.next === next ? made : build(next);
  made = null;
  return own;
};

/** Paints it for `next`, well ahead of the change. */
export async function prepareCurtain(next: string): Promise<void> {
  await document.fonts?.load('700 40px Fredoka').catch(() => undefined);
  if (!up) made = build(next);
}

/** Every part to where it belongs shut (`ms` 0: at once). */
function shut(u: Up, ms: number): void {
  const ease = ms > 0 ? `transform ${ms}ms cubic-bezier(.32,.02,.24,1)` : 'none';
  for (const p of [...u.halves, u.pelmet, u.plaque]) p.style.transition = ease;
  for (const p of u.halves) p.style.transform = 'none';
  u.pelmet.style.transform = 'none';
  u.plaque.style.transform = `translate(-50%,${Math.round(window.innerHeight * (CURTAIN.pelmet * 0.3))}px)`;
}

/** Draws it shut over a flight of `flightMs` into `next`; false when that world has no stage, and nothing covers it. */
export function closeCurtain(next: string, flightMs: number): boolean {
  if (up) return true;
  if (!dioramaWanted(next)) return false;
  const u = (up = take(next));
  document.body.appendChild(u.el);
  void u.el.offsetWidth; // where it starts from is laid out before it moves
  const ms = closeMs(flightMs);
  shut(u, ms);
  u.el.dataset.k = '0.5';
  window.setTimeout(() => (u.el.dataset.k = '1'), ms);
  return true;
}

/** The scene changes to `next` now: shut at once if it is not, and watched until it may part. */
export function changeUnder(next: string): void {
  if (!up && !dioramaWanted(next)) return;
  if (!up) {
    up = take(next);
    document.body.appendChild(up.el);
    shut(up, 0);
    up.el.dataset.k = '1';
  } else if (lookHoldOn() && !up.parting && up.el.dataset.k !== '1') {
    // A slow phone gets here before the halves have met: nothing of the change may show between them.
    shut(up, 0);
    up.el.dataset.k = '1';
  }
  watch(up);
}

function watch(u: Up): void {
  if (u.armed) return;
  u.armed = true;
  stageShown.covered = true;
  const t0 = performance.now();
  const calm = newCalm();
  let last = t0;
  let readyAt = 0;
  let sawGone = false;
  const tick = (now: number): void => {
    if (up !== u) return;
    if (stageShown.share < 0.5) sawGone = true;
    const ageMs = performance.now() - t0;
    const { share, bodies } = stageShown;
    // With the look lock the curtain stays shut while the world's look is being decided (the stage up with its first bodies, or the paintings).
    const stage = dioramaWanted(u.next) && lookPhase() !== 'painted';
    const ready = lookPhase() !== 'pending' && curtainReady({ ageMs, sawGone, share, bodies, stage });
    if (!ready) readyAt = 0;
    else if (readyAt === 0) readyAt = now;
    if (ready && calm(now - last, now - readyAt)) return open(u);
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function open(u: Up): void {
  u.parting = true;
  stageShown.covered = false;
  u.el.dataset.k = '0.5';
  const move = `transform ${CURTAIN.openMs}ms cubic-bezier(.5,0,.3,1)`;
  for (const p of [...u.halves, u.pelmet, u.plaque]) p.style.transition = move;
  u.halves[0].style.transform = ASIDE.l;
  u.halves[1].style.transform = ASIDE.r;
  u.pelmet.style.transform = 'translateY(-130%)';
  u.plaque.style.transform = 'translate(-50%,-140%)';
  window.setTimeout(() => {
    u.el.remove();
    if (up === u) up = null;
  }, CURTAIN.openMs + 60);
}

/** A Carnival scene has just been built: while the curtain is shut over it nothing in it moves on. */
export function curtainOver(scene: Phaser.Scene): void {
  const u = up;
  if (!u || u.parting) return;
  // The scene came some other way (a phone turned in the middle of the flight): it may still part.
  watch(u);
  const state = (scene as unknown as { state?: { freezeMs: number } }).state;
  if (!state) return;
  // The scene's own events by name: the rules this file is imported with are tested without the engine.
  const e = { UPDATE: 'update', SHUTDOWN: 'shutdown' } as const;
  const hold = (): void => {
    if (up !== u || u.parting) scene.events.off(e.UPDATE, hold);
    else state.freezeMs = Math.max(state.freezeMs, CURTAIN.holdMs);
  };
  scene.events.on(e.UPDATE, hold);
  scene.events.once(e.SHUTDOWN, () => scene.events.off(e.UPDATE, hold));
}

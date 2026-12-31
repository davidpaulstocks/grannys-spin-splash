/**
 * The screen punch: the whole picture kicks along the throw, a soft flash bursts at the hit and the rest of
 * the scene hushes for a moment. All of it is short transform and opacity animations on page layers (the
 * game's canvases and two small divs styled in index.html), which the browser's compositor runs at the
 * display's own rate, so a phone that draws the game 15 times a second still gets a crisp hit.
 *
 * One animation per layer carries every punch under way (`screenPunchRules.planPoses`): a new one starts
 * from where the last had got to. Additive animations would be simpler, but browsers run those on the main thread.
 *
 * While the picture is moved the game's canvas still reports its resting box, because the 3D layers and
 * Phaser's pointer read it and would otherwise resize their buffers in the middle of a hit.
 */

import { tierNow } from '../r3d/quality/tierNow';
import { view } from '../utils/view';
import { featureOn } from './featureSwitch';
import { lightTripped } from './lightFx';
import { takeScreenFlash } from './screenFlashGate';
import {
  DIM,
  FLASH_LIMIT,
  LAYER_PX,
  PUNCHES,
  PUNCH_ON,
  type FlashSpec,
  type PunchKind,
  type ZoomSpec,
} from './screenPunch.data';
import {
  DimGate,
  FlashLimiter,
  aged,
  layerTransform,
  planPoses,
  punchAllowed,
  throwDir,
  type Box,
  type Pt,
  type Punch,
} from './screenPunchRules';

let canvas: HTMLCanvasElement | null = null;
let flashEl: HTMLElement | null = null;
let dimEl: HTMLElement | null = null;
let punches: Punch[] = [];
/** The picture's animation (the game canvas's), and the other layers', while they run. */
let running: Animation[] = [];
/** The game canvas's box at rest, while it is moved. */
let rest: DOMRect | null = null;
let dimAnim: Animation | null = null;
let less: MediaQueryList | null = null;
const flashes = new FlashLimiter();
const dims = new DimGate();

/** What this device and player get now; the light mode can be tripped, and a setting changed, mid-session. */
function allowed(): ReturnType<typeof punchAllowed> {
  const tier = tierNow();
  const weak = tier === 'reduced' || tier === 'flat' || lightTripped();
  return punchAllowed(weak, less?.matches ?? false);
}

/** Makes the layers and takes up the game's canvas: once, when the game is made. */
export function installScreenPunch(game: HTMLCanvasElement): void {
  if (!featureOn('punch', PUNCH_ON) || typeof game.animate !== 'function') return;
  canvas = game;
  less = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
  const box = game.getBoundingClientRect.bind(game);
  game.getBoundingClientRect = () => rest ?? box();
  dimEl = layer('punch-dim');
  flashEl = layer('punch-flash');
  // Ahead of the game's own resize handler, which measures the canvas.
  window.addEventListener('resize', settle, true);
}

function layer(id: string): HTMLElement {
  const el = document.createElement('div');
  el.id = id;
  el.className = 'punch';
  document.body.appendChild(el);
  return el;
}

/** Whether the punch is there to be called (its switch is on and the browser can animate). */
export const punchReady = (): boolean => canvas !== null;

/**
 * A hit. (dirX, dirY) is the way the throw was going on the screen, any length. `at` is where it landed, in
 * the game's logical coordinates as drawn: without it there is a kick and no flash, hush or zoom.
 */
export function screenPunch(kind: PunchKind, dirX: number, dirY: number, at?: Pt): void {
  if (!canvas) return;
  const spec = PUNCHES[kind];
  const may = allowed();
  const hit = at ? onPage(at) : null;
  if (may.move) {
    add({
      age: 0,
      dir: throwDir(dirX, dirY),
      kickPx: spec.kickPx,
      kickMs: spec.kickMs,
      toward: hit ? fromMiddle(hit) : { x: 0, y: 0 },
      ...(spec.zoom && hit ? { zoom: spec.zoom } : {}),
    });
  }
  if (!hit) return;
  flash(spec.flash, hit, may.flash, may.screenFlash);
  if (may.dim && spec.dim > 0) hush(spec.dim, hit);
}

/** Leans the picture toward a point (logical coordinates) and back, with no kick; false when this device or player gets none. */
export function screenZoom(at: Pt, zoom: ZoomSpec): boolean {
  if (!canvas || !allowed().move) return false;
  const toward = fromMiddle(onPage(at));
  add({ age: 0, dir: { x: 0, y: 0 }, kickPx: 0, kickMs: 0, zoom, toward });
  return true;
}

/** Puts the picture back at rest at once. */
export function settle(): void {
  for (const a of running) a.cancel();
  running = [];
  punches = [];
  rest = null;
}

function pictureBox(): DOMRect {
  return (canvas as HTMLCanvasElement).getBoundingClientRect();
}

function onPage(at: Pt): Pt {
  const r = pictureBox();
  return {
    x: r.left + ((at.x - view.left) / view.width) * r.width,
    y: r.top + ((at.y - view.top) / view.height) * r.height,
  };
}

function fromMiddle(p: Pt): Pt {
  const r = pictureBox();
  const inside = (v: number, half: number): number => Math.max(-half, Math.min(half, v));
  return {
    x: inside(p.x - r.left - r.width / 2, r.width / 2),
    y: inside(p.y - r.top - r.height / 2, r.height / 2),
  };
}

/** Adds a punch to those under way and gives every layer the new plan. */
function add(p: Punch): void {
  if (!canvas) return;
  // The animation's own clock says how far the last plan has got: it starts when the browser first shows it.
  const now = running[0]?.currentTime;
  punches = [...aged(punches, typeof now === 'number' ? now : 0), p];
  const resting = pictureBox();
  const picture: Box = {
    left: resting.left,
    top: resting.top,
    w: resting.width,
    h: resting.height,
  };
  const plan = planPoses(punches, picture);
  if (plan.poses.length === 0) return;
  const old = running;
  rest = resting;
  running = layers().map(({ el, box }) =>
    el.animate(
      plan.poses.map((pose) => ({ transform: layerTransform(pose, box ?? picture, picture) })),
      { duration: plan.ms, easing: 'linear' },
    ),
  );
  for (const a of old) a.cancel();
  const lead = running[0];
  if (lead) lead.onfinish = () => running[0] === lead && settle();
}

/** The canvases on the page, the game's first. The others are fixed, so their offsets are their resting boxes. */
function layers(): { el: HTMLElement; box: Box | null }[] {
  const out: { el: HTMLElement; box: Box | null }[] = [];
  if (canvas) out.push({ el: canvas, box: null });
  for (const c of document.querySelectorAll('canvas')) {
    if (c === canvas || c.offsetWidth === 0) continue;
    const box = { left: c.offsetLeft, top: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight };
    out.push({ el: c, box });
  }
  return out;
}

/** A layer's transform: its middle at `p`, `px` wide. */
const placed = (p: Pt, px: number): string =>
  `translate3d(${(p.x - LAYER_PX / 2).toFixed(1)}px, ${(p.y - LAYER_PX / 2).toFixed(1)}px, 0px) scale(${(px / LAYER_PX).toFixed(3)})`;

/** Wide enough to cover the window from any point in it. */
const coverPx = (): number => 2.2 * Math.hypot(window.innerWidth, window.innerHeight);

function flash(asked: FlashSpec, at: Pt, bright: number, screenOk: boolean): void {
  const now = performance.now();
  const f = flashes.take(asked, now, screenOk && (asked.size > 0 || takeScreenFlash(now)));
  if (!f || !flashEl) return;
  const r = pictureBox();
  const px = f.size > 0 ? f.size * Math.min(r.width, r.height) : coverPx();
  const transform = placed(at, px);
  const opacity = f.peak * bright;
  for (const a of flashEl.getAnimations()) a.cancel();
  flashEl.animate(
    [
      { transform, opacity },
      { transform, opacity, offset: FLASH_LIMIT.peakShare },
      { transform, opacity: 0 },
    ],
    { duration: f.ms, easing: 'linear' },
  );
}

function hush(level: number, at: Pt): void {
  const d = dims.take(performance.now());
  if (!d || !dimEl) return;
  const transform = placed(at, coverPx());
  const ms = Math.max(d.holdMs, DIM.edgeMs * 2);
  const old = dimAnim;
  dimAnim = dimEl.animate(
    [
      { transform, opacity: d.down ? level : 0 },
      { transform, opacity: level, offset: DIM.edgeMs / ms },
      { transform, opacity: level, offset: 1 - DIM.edgeMs / ms },
      { transform, opacity: 0 },
    ],
    { duration: ms, easing: 'linear' },
  );
  old?.cancel();
}

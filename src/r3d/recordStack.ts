/**
 * Tells Poki's playtest recorder which canvases make the picture (docs/PLAYTEST_31C_DESKTOP_2026-12-31.md). A computer
 * lays the 3D on canvases of its own, under and over the game's. Left alone, the recorder lists the canvases it can see
 * once, and looks again only when one of them leaves the page: a new world's stage is still hidden then, so every
 * world after the first was recorded as the game's see-through canvas alone, on black. Nothing a player sees changes.
 */

import { playtestCanvases } from '../poki';
import { featureOn } from '../systems/featureSwitch';

/** The kill switch (`?recordstack=0` in a test link): the recorder finds its canvases itself again. */
const RECORD_STACK_ON = true;
/** Several layers change together: they are told once, this long after the last, ms. */
const SETTLE_MS = 60;

const layers = new Map<HTMLCanvasElement, number>();
let told: readonly HTMLCanvasElement[] = [];
let timer = 0;

const seen = (c: HTMLCanvasElement): boolean =>
  c.isConnected && c.style.display !== 'none' && c.style.visibility !== 'hidden';

/** The canvases that make the picture now, the lowest first (the order they are laid over each other). */
export function stackNow(game: HTMLCanvasElement): HTMLCanvasElement[] {
  const all: [HTMLCanvasElement, number][] = [...layers, [game, 0]];
  return all
    .filter(([c]) => c === game || seen(c))
    .sort((a, b) => a[1] - b[1])
    .map(([c]) => c);
}

/** A 3D canvas laid at `z` round the `game`'s was put up, shown, hidden or taken away. */
export function layerChanged(canvas: HTMLCanvasElement, z: number, game: HTMLCanvasElement): void {
  if (!featureOn('recordstack', RECORD_STACK_ON)) return;
  if (canvas.isConnected) layers.set(canvas, z);
  else layers.delete(canvas);
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    const now = stackNow(game);
    if (now.length === told.length && now.every((c, i) => c === told[i])) return;
    told = now;
    playtestCanvases(now);
  }, SETTLE_MS);
}

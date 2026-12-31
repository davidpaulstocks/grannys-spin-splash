/** Keeps the overlay's canvas and its made shaders from one world to the next, so the 3D launcher is there from a new world's first frames (it was painted for the second its shaders took again). */

import { R3dLayer } from './R3dLayer';

/** A kept layer nobody has taken up is let go after this long, ms. */
const KEEP_MS = 12_000;

interface Kept {
  readonly layer: R3dLayer;
  /** Frees what the last world drew: held until the next one has its own, as a shader lives only while something uses it. */
  readonly drop: () => void;
  timer: number;
}

let kept: Kept | null = null;

/** The kept layer for the canvas `under`, or a new one; `settled` is called once the new things are ready to draw. */
export function takeLayer(
  under: HTMLCanvasElement,
  onLost: () => void,
): { layer: R3dLayer; settled: () => void } {
  if (kept?.layer.lost) letGo();
  const k = kept;
  kept = null;
  if (!k) return { layer: new R3dLayer(under, onLost), settled: () => undefined };
  window.clearTimeout(k.timer);
  k.layer.renew(onLost);
  let dropped = false;
  const settled = (): void => {
    if (!dropped) k.drop();
    dropped = true;
  };
  return { layer: k.layer, settled };
}

/** The world is over but the overlay is not: it goes dark and waits for the next. */
export function keepLayer(layer: R3dLayer, drop: () => void): void {
  letGo();
  layer.shown = false;
  kept = { layer, drop, timer: window.setTimeout(letGo, KEEP_MS) };
}

function letGo(): void {
  const k = kept;
  kept = null;
  if (!k) return;
  window.clearTimeout(k.timer);
  k.drop();
  k.layer.destroy();
}

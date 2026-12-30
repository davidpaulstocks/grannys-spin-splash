/**
 * The frost behind a card: the world as it stood when the card came up, read once into a picture a few dozen texels
 * wide and shown stretched, which blurs it. The canvases (the 3D stage, Phaser, the launcher) can only be read in the
 * task they were drawn in, so the pause waits for the end of the coming frame, reads them there, and then goes on.
 * Only where the device keeps up (`feelTier() === 'full'`): anything else is plain tinted glass, at once.
 */

import Phaser from 'phaser';

import { feelTier } from '../../systems/feelTier';
import { view } from '../../utils/view';
import { glassOn } from './glassOn';
import type { Backing } from './glassPaint';

/** The slice's longer side, texels: fewer is softer. A first, larger copy keeps the small one from flickering out details. */
const FIRST_PX = 256;
const SLICE_PX = 40;
/** The pause never waits longer than this for that frame (a hidden or stalled window draws none), ms. */
const WAIT_MS = 120;

let slice: HTMLCanvasElement | null = null;
let serial = 0;

function shrink(from: HTMLCanvasElement[], long: number): HTMLCanvasElement | null {
  const lead = from[0];
  if (!lead || lead.width === 0 || lead.height === 0) return null;
  const k = long / Math.max(view.width, view.height);
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(view.width * k));
  out.height = Math.max(1, Math.round(view.height * k));
  const c = out.getContext('2d');
  if (!c) return null;
  c.imageSmoothingEnabled = true;
  for (const f of from) c.drawImage(f, 0, 0, out.width, out.height);
  return out;
}

/** Every canvas of the game that covers the same box as Phaser's, from the back to the front. */
function layers(game: Phaser.Game): HTMLCanvasElement[] {
  const box = game.canvas.getBoundingClientRect();
  const z = (c: HTMLCanvasElement): number => Number(c.style.zIndex) || 0;
  return [...document.querySelectorAll('canvas')]
    .filter((c) => {
      const b = c.getBoundingClientRect();
      return Math.abs(b.width - box.width) < 2 && Math.abs(b.height - box.height) < 2;
    })
    .sort((a, b) => z(a) - z(b));
}

let waiting = false;

/** True while a pause is waiting for its picture (a second press must not start another). */
export const frostWaiting = (): boolean => waiting;

/** Takes the slice at the end of the coming frame and then calls `then`; at once where there is no frost to take. */
export function takeFrost(scene: Phaser.Scene, then: () => void): void {
  slice = null;
  if (!glassOn() || feelTier() !== 'full' || document.hidden) return then();
  waiting = true;
  const events = scene.game.events;
  const go = (): void => {
    if (!waiting) return;
    waiting = false;
    window.clearTimeout(timer);
    events.off(Phaser.Core.Events.POST_RENDER, capture);
    // The scene may have gone in the meantime (the next world began): there is nothing to pause.
    if (scene.scene.isActive()) then();
  };
  const capture = (): void => {
    try {
      const first = shrink(layers(scene.game), FIRST_PX);
      slice = first && shrink([first], SLICE_PX);
      serial += 1;
    } catch {
      slice = null; // a canvas that will not be read: plain glass
    }
    go();
  };
  const timer = window.setTimeout(go, WAIT_MS);
  events.once(Phaser.Core.Events.POST_RENDER, capture);
}

/** What stands behind a card centred on (x, y), or undefined for plain glass. */
export function frostBehind(x: number, y: number): { key: string; draw: Backing } | undefined {
  const from = slice;
  if (!from) return undefined;
  return {
    key: `frost${serial}`,
    draw: (c) => {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(from, view.left - x, view.top - y, view.width, view.height);
    },
  };
}

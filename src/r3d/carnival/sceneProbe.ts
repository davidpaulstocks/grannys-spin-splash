/**
 * What the overlay reads from the running Carnival. The game's own classes keep these private; this one
 * file names every field the overlay leans on, so a rename there is found here (and the overlay simply
 * stays off when something is missing). It reads; it never writes.
 */

import type Phaser from 'phaser';

import type { CarnivalFire } from '../../scenes/carnival/CarnivalFire';
import type { SlingControl } from '../../scenes/carnival/controls/SlingControl';
import type { BarrelRig } from '../../scenes/show/rig/BarrelRig';
import type { P2 } from '../project';

type Images = Phaser.GameObjects.Image;

/** The painted rig's private state. */
export interface RigInside {
  readonly _pivot: P2;
  readonly _turn: number;
  readonly _shown: number;
  readonly _stretch: number;
  readonly _snapAt: number;
  readonly _shotAt: number;
  readonly _blink: number;
  readonly _image: Images;
  readonly _frames: object | null;
}

/** A drawn band and its pouch. */
export interface BandInside {
  readonly _look: object;
  readonly _whip: object;
  readonly _pouch: Images;
}

/** The sling's. */
export interface SlingInside {
  readonly dragging: boolean;
  readonly _band: BandInside;
}

/** The first lesson: its own demonstration band, and the hand that pulls it. */
export interface LessonInside {
  readonly _band?: BandInside & { readonly _back: number };
  readonly _hand?: Images | null;
}

interface SceneInside {
  readonly _rig: BarrelRig | null;
  readonly _fire: CarnivalFire | null;
  readonly _hand?: LessonInside | null;
  readonly _placeId?: string;
  readonly state?: { readonly mode?: string };
}

export const sceneInside = (scene: Phaser.Scene): SceneInside => scene as unknown as SceneInside;

export const rigInside = (rig: BarrelRig): RigInside => rig as unknown as RigInside;

/** The sling in use, alone or inside the mouse's scheme (null under another scheme). */
export function slingOf(fire: CarnivalFire): SlingInside | null {
  const impl = (fire.scheme as unknown as { _impl?: { _sling?: SlingControl; _band?: unknown } })
    ._impl;
  const own = impl?._sling ?? (impl?._band ? impl : null);
  const s = own as unknown as SlingInside | null;
  return s?._band?._pouch ? s : null;
}

/** Every picture held by `o`, in its own fields, lists and parts (never its scene). */
export function picturesIn(o: object | null, deep = 6): Images[] {
  if (!o) return [];
  const found: Images[] = [];
  const visit = (v: unknown, left: number): void => {
    if (!v || typeof v !== 'object' || left < 0) return;
    if ('cameraFilter' in v) return void found.push(v as Images);
    if (Array.isArray(v)) return v.forEach((x) => visit(x, left - 1));
    if ('sys' in v || 'constructor' in v === false) return;
    for (const [k, x] of Object.entries(v)) if (k !== '_scene') visit(x, left - 1);
  };
  visit(o, deep);
  return found;
}

/** Every picture of the painted launcher. */
export const paintedRig = (rig: BarrelRig): Images[] => {
  const r = rigInside(rig);
  return [r._image, ...picturesIn(r._frames)];
};

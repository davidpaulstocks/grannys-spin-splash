/**
 * Where the barrel view's band is tied and where its shot sits, on screen (`show/rig/BarrelRig.ts`
 * asks each frame): the frames' ties, or an old single picture's forks, laid on the rig picture; the
 * slack pouch of a launcher painted without its band; and, for a launcher with no band at all, the
 * seat its shot rides in, how big that shot is and the most it may span (its cup).
 */

import type Phaser from 'phaser';

import { POUCH_FILL, SEATED_REF_PX } from '../launchers/art/newArtLook.data';
import type { Pt } from './bandArt';
import { bandPoints } from './bandPoints';
import type { LauncherFrames } from './LauncherFrames';

/** The rig as it stands this frame. */
export interface RigNow {
  readonly frames: LauncherFrames | null;
  /** An old single picture's band ties (null: unmarked, or the frames say). */
  readonly forks: { l: Pt; r: Pt } | null;
  readonly image: Phaser.GameObjects.Image;
  readonly pivot: Pt;
  /** How far the picture is pushed back along its barrel (the kick and the pull). */
  readonly push: number;
  readonly muzzle: Pt;
  /** How tall the launcher stands, px. */
  readonly heightPx: number;
}

/** The band's ties on screen, its slack pouch and the angle the launcher points along. */
export interface RigBand {
  l: Pt;
  r: Pt;
  rest: Pt;
  restPx: number;
  angle: number;
}

/** What the sling is told about the launcher (controls/SlingBand.ts `BandTies`). */
export interface RigForks {
  l: Pt;
  r: Pt;
  rest?: Pt;
  restPx?: number;
  seat?: Pt;
  seatScale?: number;
  seatMax?: number | undefined;
  /** A band launcher of the new art: its pouch shot sized with the rig, not in fixed px (absent: 1). */
  pouchScale?: number;
  /** A band launcher of the new art: the most its pouch shot's longest side may span, px (`POUCH_FILL`). */
  pouchMax?: number | undefined;
}

/** The band's ties on screen and, for a launcher painted without its band, where its slack pouch hangs. */
export function rigBand(n: RigNow): RigBand | null {
  const t = n.frames?.ties();
  const f = t ? { l: { x: t[0], y: t[1] }, r: { x: t[2], y: t[3] } } : n.forks;
  if (!f) return null;
  return bandPoints(f, {
    pivot: n.pivot,
    width: n.image.displayWidth,
    height: n.image.displayHeight,
    rotation: n.image.rotation,
    push: n.push,
    muzzle: n.muzzle,
  });
}

/**
 * Where the band is tied, on screen (null if unmarked); a bandless-painted launcher also gives its
 * slack pouch (`rest`); a launcher with no band at all gives only where its shot sits (`seat`).
 */
export function rigForks(n: RigNow): RigForks | null {
  const scale = n.heightPx / SEATED_REF_PX;
  if (n.frames?.bandless) {
    const m = n.muzzle;
    return { l: m, r: m, seat: m, seatScale: scale, seatMax: n.frames.seatMax(n.image) };
  }
  const b = rigBand(n);
  if (!b) return null;
  if (!n.frames) return { l: b.l, r: b.r };
  const gap = n.frames.restTieGap;
  const max = gap === undefined ? undefined : gap * n.image.displayWidth * POUCH_FILL;
  const pouch = n.frames.newArt ? { pouchScale: scale, pouchMax: max } : {};
  return { l: b.l, r: b.r, rest: b.rest, restPx: b.restPx, ...pouch };
}

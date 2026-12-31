/**
 * The wheel's pictures: the painted ones (fetched on demand, listed in `WHEEL_ART_READY`) and the
 * baked drawings that stand in for each when it is not there (rim, hub, pegs, segment frames, the
 * golden frame, the glow, the burst). Everything is drawn once into a texture, never per frame.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { preloadWorldThumb } from '../../../entities/world/worldBackgrounds';
import { queuePicture } from '../../../utils/onDemandArt';
import { WHEEL_ART_READY, WHEEL_LOOK, WHEEL_PICTURES } from './wheel.data';

type Name = keyof typeof WHEEL_PICTURES;

/** Queues the painted pictures (those listed and not yet in) on the scene's loader; the caller starts the loader. */
export function queueWheelArt(scene: Phaser.Scene, names: readonly Name[]): void {
  for (const n of names) {
    const p = WHEEL_PICTURES[n];
    if (WHEEL_ART_READY.includes(n)) queuePicture(scene, p.key, p.path);
  }
}

/** Fetches painted pictures and the worlds' small ones now and calls `then` once when the loader is done (a file that fails to load is left to its baked stand-in). */
export function loadWheelArt(
  scene: Phaser.Scene,
  names: readonly Name[],
  then: () => void,
  thumbs: readonly string[] = [],
): void {
  queueWheelArt(scene, names);
  queueThumbs(scene, thumbs);
  if (scene.load.list.size === 0) return then();
  scene.load.once('complete', then);
  if (!scene.load.isLoading()) scene.load.start();
}

/** Queues the small pictures of these worlds on the scene's loader (those not in yet); the caller starts the loader. */
export function queueThumbs(scene: Phaser.Scene, ids: readonly string[]): void {
  for (const id of ids) preloadWorldThumb(scene, id);
}

/** True when the painted picture is in (else the baked fallback is used). */
export const painted = (scene: Phaser.Scene, name: Name): boolean =>
  scene.textures.exists(WHEEL_PICTURES[name].key);

/** A texture key for a baked piece at a size. */
const key = (what: string, size: number, extra = ''): string =>
  `wheel-${what}-${Math.round(size)}${extra}`;

/** The wedges under the medallions: a fan of `n` slices in the brand colours, radius `r`. */
export function bakeWedges(scene: Phaser.Scene, n: number, r: number): string {
  const k = key('wedges', r, `-${n}`);
  bakeGraphics(scene, k, r, (g) => {
    const seg = (Math.PI * 2) / n;
    const colours = WHEEL_LOOK.sliceColours;
    for (let i = 0; i < n; i++) {
      // Segment i is centred `i * seg` clockwise from the top.
      const a0 = -Math.PI / 2 + i * seg - seg / 2;
      g.fillStyle(colours[i % colours.length] ?? 0xffffff, 1);
      g.slice(0, 0, r, a0, a0 + seg, false);
      g.fillPath();
    }
    g.lineStyle(Math.max(2, r * 0.02), WHEEL_LOOK.inkColour, 0.55);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * seg - seg / 2;
      g.lineBetween(0, 0, Math.cos(a) * r, Math.sin(a) * r);
    }
  });
  return k;
}

/** The rim: a pink ring with a gold edge and a ring of lights (the stand-in for `wheel_rim`). */
export function bakeRim(scene: Phaser.Scene, r: number): string {
  const k = key('rim', r);
  bakeGraphics(scene, k, r, (g) => {
    const w = r * 0.26;
    g.lineStyle(w, WHEEL_LOOK.rimColour, 1);
    g.strokeCircle(0, 0, r - w / 2);
    g.lineStyle(r * 0.04, WHEEL_LOOK.goldColour, 1);
    g.strokeCircle(0, 0, r - r * 0.02);
    g.strokeCircle(0, 0, r - w);
    g.fillStyle(WHEEL_LOOK.paperColour, 1);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.fillCircle(Math.cos(a) * (r - w / 2), Math.sin(a) * (r - w / 2), r * 0.028);
    }
  });
  return k;
}

/** The hub: a gold cap. */
export function bakeHub(scene: Phaser.Scene, r: number): string {
  const k = key('hub', r);
  bakeGraphics(scene, k, r, (g) => {
    g.fillStyle(WHEEL_LOOK.inkColour, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(WHEEL_LOOK.goldColour, 1);
    g.fillCircle(0, 0, r * 0.9);
    g.fillStyle(0xffffff, 0.45);
    g.fillCircle(-r * 0.25, -r * 0.3, r * 0.3);
  });
  return k;
}

/** A peg: a small gold knob. */
export function bakePeg(scene: Phaser.Scene, r: number): string {
  const k = key('peg', r);
  bakeGraphics(scene, k, r, (g) => {
    g.fillStyle(WHEEL_LOOK.inkColour, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(WHEEL_LOOK.goldColour, 1);
    g.fillCircle(0, 0, r * 0.75);
  });
  return k;
}

/** A square frame for a medallion: its opening is `size` wide; gold is thick and glowing. */
export function bakeFrame(scene: Phaser.Scene, size: number, gold: boolean): string {
  const k = key(gold ? 'framegold' : 'frame', size);
  const t = size * (gold ? 0.14 : 0.09);
  bakeGraphics(scene, k, size / 2 + t, (g) => {
    const outer = size + 2 * t;
    g.lineStyle(t, gold ? WHEEL_LOOK.goldColour : WHEEL_LOOK.paperColour, 1);
    g.strokeRoundedRect(-outer / 2 + t / 2, -outer / 2 + t / 2, outer - t, outer - t, t);
    g.lineStyle(Math.max(2, t * 0.22), WHEEL_LOOK.inkColour, 1);
    g.strokeRoundedRect(-outer / 2, -outer / 2, outer, outer, t * 1.1);
  });
  return k;
}

/** A soft warm glow (the stand-in for `wheel_glow`). */
export function bakeGlow(scene: Phaser.Scene, r: number): string {
  const k = key('glow', r);
  bakeGraphics(scene, k, r, (g) => {
    for (let i = 10; i >= 1; i--) {
      g.fillStyle(WHEEL_LOOK.goldColour, 0.05);
      g.fillCircle(0, 0, (r * i) / 10);
    }
  });
  return k;
}

/** A paper tile of the board (done worlds wear gold). */
export function bakeTile(scene: Phaser.Scene, size: number, done: boolean): string {
  const k = key(done ? 'tiledone' : 'tile', size);
  bakeGraphics(scene, k, size / 2, (g) => {
    g.fillStyle(done ? 0xfff3c4 : WHEEL_LOOK.paperColour, 1);
    g.fillRoundedRect(-size / 2, -size / 2, size, size, size * 0.14);
    g.lineStyle(Math.max(2, size * 0.04), done ? WHEEL_LOOK.goldColour : 0x9a97a8, 1);
    g.strokeRoundedRect(-size / 2, -size / 2, size, size, size * 0.14);
  });
  return k;
}

/** A dot of a colour (the trail, a world not yet seen). */
export function bakeDot(scene: Phaser.Scene, r: number, colour: number): string {
  const k = key('dot', r, `-${colour.toString(16)}`);
  bakeGraphics(scene, k, r, (g) => {
    g.fillStyle(WHEEL_LOOK.inkColour, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(colour, 1);
    g.fillCircle(0, 0, r * 0.7);
  });
  return k;
}

/** The pointer's stand-in: a pink arrow pointing down. */
export function bakePointer(scene: Phaser.Scene, h: number): string {
  const k = key('pointer', h);
  bakeGraphics(scene, k, h / 2, (g) => {
    g.fillStyle(WHEEL_LOOK.inkColour, 1);
    g.fillTriangle(-h * 0.34, -h / 2, h * 0.34, -h / 2, 0, h / 2);
    g.fillStyle(WHEEL_LOOK.rimColour, 1);
    g.fillTriangle(-h * 0.26, -h * 0.44, h * 0.26, -h * 0.44, 0, h * 0.36);
  });
  return k;
}

/** The painted key if it is in, else a baked fallback made by `bake`. */
export function pictureOr(scene: Phaser.Scene, name: Name, bake: () => string): string {
  return painted(scene, name) ? WHEEL_PICTURES[name].key : bake();
}

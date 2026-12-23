/**
 * Bakes a blaster's bomb into textures, once: the body at three sizes, its wake, one shed drop, and
 * (shared by every blaster) the soft shadow. Canvas textures, so the glass has real gradients; each is
 * drawn at the canvas's own density, like `utils/bake.ts`. Only the two latest blasters' textures are
 * kept: a launcher won mid-world bakes a new set.
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../../../config';
import { textureIsLive } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { FLIGHT, TEX, WAKE } from './look.data';
import type { LookSpec } from './look.types';
import { paintBomb } from './paintBody';
import { paintDrop, paintShadow, paintWake } from './paintTrail';
import { SHAPES } from './shapes.data';

/** The shadow's radius in its picture, px. */
export const SHADOW_PX = 48;
/** The pouch balloon's radius in its picture, px (about what a full pull swells it to). */
const POUCH_PX = 44;
/** The shed drop's radius in its picture, px. */
export const DROP_PX = 9;
export const LOOK_ART = { shadow: 'pl_shadow' } as const;

export interface BodyTex {
  readonly key: string;
  /** The body radius it was baked at, px. */
  readonly r: number;
}

export interface LookKeys {
  readonly spec: LookSpec;
  /** The body, small to big (`lookRules.texIndexFor` picks one). */
  readonly bodies: readonly BodyTex[];
  /** The body as it sits in the sling's pouch: the biggest, on a pale backing. */
  readonly pouch: BodyTex;
  /** The wake's texture, or null for a shape with none. */
  readonly wake: string | null;
  readonly drop: string;
}

/** Draws into a new canvas texture reaching `halfW` by `halfH` logical px from its centre; does nothing if `key` is live. */
export function bakeCanvas(
  scene: Phaser.Scene,
  key: string,
  halfW: number,
  halfH: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): void {
  if (textureIsLive(scene, key)) return;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const w = Math.ceil(halfW * 2 * RENDER_SCALE);
  const h = Math.ceil(halfH * 2 * RENDER_SCALE);
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.translate(w / 2, h / 2);
  ctx.scale(RENDER_SCALE, RENDER_SCALE);
  draw(ctx);
  tex.refresh();
}

/** The gun ids whose textures are held, oldest first. */
const held: string[] = [];
/**
 * The world's own blaster and the three launchers its padlocks hand over: with only two kept, the
 * first blaster's set was dropped by the second prize and baked again when the next world began.
 */
const KEEP = 4;

function keysOf(gunId: string): string[] {
  return [
    ...TEX.sizes.map((_, i) => `pl_body_${gunId}_${i}`),
    `pl_wake_${gunId}`,
    `pl_drop_${gunId}`,
    `pl_pouch_${gunId}`,
  ];
}

/**
 * The bakes of everything `spec`'s bomb is drawn with, one texture a job (each idempotent), so a
 * warm-up can spread them over frames: a launcher about to be won is baked before it is in hand.
 */
export function lookBakes(scene: Phaser.Scene, spec: LookSpec): (() => void)[] {
  const def = SHAPES[spec.shape];
  const [b0, b1, b2, wakeKey, dropKey, pouchKey] = keysOf(spec.gunId) as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  const jobs = [b0, b1, b2].map((key, i) => () => {
    const size = TEX.sizes[i] as (typeof TEX.sizes)[number];
    const half = def.reach * size.r;
    bakeCanvas(scene, key, half, half, (ctx) =>
      paintBomb(ctx, spec, { r: size.r, outline: size.outline, detail: i }),
    );
  });
  const big = TEX.sizes[TEX.sizes.length - 1] as (typeof TEX.sizes)[number];
  jobs.push(() =>
    bakeCanvas(scene, pouchKey, def.reach * POUCH_PX, def.reach * POUCH_PX, (ctx) =>
      paintBomb(ctx, spec, { r: POUCH_PX, outline: big.outline, detail: 2, backing: 0.9 }),
    ),
  );
  const kind = FLIGHT[spec.shape].wake;
  if (kind !== 'none')
    jobs.push(() =>
      bakeCanvas(scene, wakeKey, WAKE.lenPx / 2, WAKE.halfPx, (ctx) => {
        // The head sits at the picture's right edge, so the image is hung by that edge.
        ctx.translate(WAKE.lenPx / 2, 0);
        paintWake(ctx, kind, spec.palette);
      }),
    );
  jobs.push(
    () =>
      bakeCanvas(scene, dropKey, DROP_PX + 2, DROP_PX + 2, (ctx) =>
        paintDrop(ctx, spec.palette, 0, 0, DROP_PX),
      ),
    () =>
      bakeCanvas(scene, LOOK_ART.shadow, SHADOW_PX, SHADOW_PX, (ctx) =>
        paintShadow(ctx, COLOUR.ink, SHADOW_PX),
      ),
  );
  return jobs;
}

/** Bakes everything `spec`'s bomb is drawn with (idempotent) and returns the keys. */
export function bakeLook(scene: Phaser.Scene, spec: LookSpec): LookKeys {
  for (const job of lookBakes(scene, spec)) job();
  const [b0, b1, b2, wakeKey, dropKey, pouchKey] = keysOf(spec.gunId) as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  const bodies = [b0, b1, b2].map((key, i) => ({
    key,
    r: (TEX.sizes[i] as (typeof TEX.sizes)[number]).r,
  }));
  const kind = FLIGHT[spec.shape].wake;
  // Keep this blaster's and the one before it; drop the textures of any older one.
  const at = held.indexOf(spec.gunId);
  if (at >= 0) held.splice(at, 1);
  held.push(spec.gunId);
  while (held.length > KEEP) {
    const old = held.shift() as string;
    for (const key of keysOf(old)) if (scene.textures.exists(key)) scene.textures.remove(key);
  }
  return {
    spec,
    bodies,
    pouch: { key: pouchKey, r: POUCH_PX },
    wake: kind === 'none' ? null : wakeKey,
    drop: dropKey,
  };
}

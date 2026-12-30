/**
 * Glass drawn once into a texture with the 2D canvas (Phaser's Graphics has no soft shadow and no gradient): a soft
 * shadow outside the shape only, a tinted body, light in its upper half and a thin bright edge. A card over a held
 * picture can carry a blurred slice of it (`frost.ts`); nothing here ever runs twice for one key.
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../../config';
import { textureIsLive } from '../../utils/bake';
import { LOOKS, PLATE, type GlassLook, type LookName } from './glass.data';
import { cornerFor } from './glassRules';

type Ctx = CanvasRenderingContext2D;

export function roundPath(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const k = cornerFor(w, h, r);
  c.beginPath();
  c.moveTo(x + k, y);
  c.arcTo(x + w, y, x + w, y + h, k);
  c.arcTo(x + w, y + h, x, y + h, k);
  c.arcTo(x, y + h, x, y, k);
  c.arcTo(x, y, x + w, y, k);
  c.closePath();
}

export const css = (rgb: readonly [number, number, number], a: number): string =>
  `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

/** A soft shadow round the shape just pathed by `path`, with the shape's own inside left clear. */
export function softShadow(c: Ctx, path: () => void, alpha: number, density: number): void {
  c.save();
  c.shadowColor = `rgba(20,21,40,${alpha})`;
  // The canvas's own scale does not reach its shadows.
  c.shadowBlur = PLATE.shadowBlurPx * density;
  c.shadowOffsetY = PLATE.shadowDropPx * density;
  c.fillStyle = '#000';
  path();
  c.fill();
  c.restore();
  c.save();
  c.globalCompositeOperation = 'destination-out';
  path();
  c.fill();
  c.restore();
}

/** Glass over whatever is already inside `path` (a frost slice, or nothing), `h` tall about (0, 0). */
export function paintGlass(
  c: Ctx,
  path: (inset: number) => void,
  h: number,
  look: GlassLook,
): void {
  const down = (stops: readonly (readonly [number, string])[]): CanvasGradient => {
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    for (const [at, colour] of stops) g.addColorStop(at, colour);
    return g;
  };
  path(0);
  c.fillStyle = down([
    [0, css(look.rgb, look.top)],
    [1, css(look.rgb, look.bottom)],
  ]);
  c.fill();
  c.fillStyle = down([
    [0, `rgba(255,255,255,${look.sheen})`],
    [0.5, 'rgba(255,255,255,0)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  c.fill();
  path(PLATE.edgePx / 2);
  c.lineWidth = PLATE.edgePx;
  c.strokeStyle = down([
    [0, `rgba(255,255,255,${look.edge[0]})`],
    [0.55, `rgba(255,255,255,${look.edge[1]})`],
    [1, `rgba(255,255,255,${look.edge[2]})`],
  ]);
  c.stroke();
}

/** Runs `draw` once into texture `key`, `w` by `h` logical px about (0, 0), at the canvas's own density. */
export function bakeCanvas(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (c: Ctx, density: number) => void,
): string {
  if (textureIsLive(scene, key)) return key;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const d = RENDER_SCALE;
  const tex = scene.textures.createCanvas(key, Math.ceil(w * d), Math.ceil(h * d));
  if (!tex) return key;
  const c = tex.context;
  c.save();
  c.translate(tex.width / 2, tex.height / 2);
  c.scale(d, d);
  draw(c, d);
  c.restore();
  tex.refresh();
  return key;
}

/** What is behind a card, drawn into it before its tint (`frost.ts`). */
export type Backing = (c: Ctx, w: number, h: number) => void;

/** The baked picture of a plate `w` by `h` with corner `r`; a plate with a `backing` has its own key. */
export function bakePlate(
  scene: Phaser.Scene,
  name: LookName,
  w: number,
  h: number,
  r: number = PLATE.radius,
  backing?: { readonly key: string; readonly draw: Backing },
): string {
  const key = `glass:${name}:${Math.round(w)}x${Math.round(h)}:${Math.round(r)}:${backing?.key ?? ''}`;
  return bakePlateAs(scene, key, name, w, h, r, backing);
}

/** As `bakePlate`, into a key of the caller's own. */
export function bakePlateAs(
  scene: Phaser.Scene,
  key: string,
  name: LookName,
  w: number,
  h: number,
  r: number,
  backing?: { readonly draw: Backing },
): string {
  const m = PLATE.marginPx * 2;
  const look = LOOKS[name];
  return bakeCanvas(scene, key, w + m, h + m, (c, density) => {
    const path = (inset: number): void =>
      roundPath(
        c,
        -w / 2 + inset,
        -h / 2 + inset,
        w - inset * 2,
        h - inset * 2,
        cornerFor(w, h, r) - inset,
      );
    softShadow(c, () => path(0), look.shadow, density);
    if (backing) {
      c.save();
      path(0);
      c.clip();
      backing.draw(c, w, h);
      c.restore();
    }
    paintGlass(c, path, h, look);
  });
}

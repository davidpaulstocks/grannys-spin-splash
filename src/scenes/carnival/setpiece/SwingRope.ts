/** A swing's two ropes: twisted, Ink-outlined, baked once per colour and tiled, so a frame costs two quads and two knots. */

import Phaser from 'phaser';

import { RENDER_SCALE } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { SWING_ROPE as R } from './swingRope.data';

const ROPES = 2;
const SPACE = 8;

function mix(c: number, to: number, k: number): number {
  const ch = (s: number): number => {
    const a = (c >> s) & 255;
    const b = (to >> s) & 255;
    return Math.round(a + (b - a) * k);
  };
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** Bakes the rope tile (and its knot) for a colour once; the same key is reused after. */
function bakeRope(scene: Phaser.Scene, colour: number): { tile: string; knot: string } {
  const tile = `swing_rope_${colour.toString(16)}`;
  const knot = `${tile}_knot`;
  const s = RENDER_SCALE;
  if (!scene.textures.exists(tile)) {
    const w = Math.ceil((R.width + SPACE) * s);
    const h = Math.ceil(R.twist * s);
    const tex = scene.textures.createCanvas(tile, w, h);
    const c = tex?.getContext();
    if (tex && c) {
      const x0 = (w - R.width * s) / 2;
      const rw = R.width * s;
      c.fillStyle = css(colour);
      c.fillRect(x0, 0, rw, h);
      // Slanted strands: a dark groove and a light ridge, wrapped so the tile is seamless.
      for (let k = -1; k <= 1; k++) {
        const dy = k * h;
        c.lineWidth = 3 * s;
        c.strokeStyle = css(mix(colour, R.ink, 0.45));
        c.beginPath();
        c.moveTo(x0, h * 0.2 + dy + rw * 0.5);
        c.lineTo(x0 + rw, h * 0.2 + dy - rw * 0.5);
        c.stroke();
        c.lineWidth = 2.5 * s;
        c.strokeStyle = css(mix(colour, 0xf5f2e8, R.highlight));
        c.beginPath();
        c.moveTo(x0, h * 0.7 + dy + rw * 0.5);
        c.lineTo(x0 + rw, h * 0.7 + dy - rw * 0.5);
        c.stroke();
      }
      c.fillStyle = css(R.ink);
      c.fillRect(x0 - R.outline * s, 0, R.outline * s, h);
      c.fillRect(x0 + rw, 0, R.outline * s, h);
      tex.refresh();
    }
  }
  if (!scene.textures.exists(knot)) {
    const d = Math.ceil((R.knot + R.outline * 2) * s);
    const tex = scene.textures.createCanvas(knot, d, d);
    const c = tex?.getContext();
    if (tex && c) {
      c.fillStyle = css(R.ink);
      c.beginPath();
      c.arc(d / 2, d / 2, d / 2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = css(colour);
      c.beginPath();
      c.arc(d / 2, d / 2, d / 2 - R.outline * s, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = css(mix(colour, 0xf5f2e8, R.highlight));
      c.beginPath();
      c.arc(d / 2 - d * 0.12, d / 2 - d * 0.12, d * 0.14, 0, Math.PI * 2);
      c.fill();
      tex.refresh();
    }
  }
  return { tile, knot };
}

export class SwingRope {
  private readonly _ropes: Phaser.GameObjects.TileSprite[] = [];
  private readonly _knots: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, colour: number, depth: number) {
    const { tile, knot } = bakeRope(scene, colour);
    const w = Math.ceil((R.width + SPACE) * RENDER_SCALE);
    for (let i = 0; i < ROPES; i++) {
      this._ropes.push(
        scene.add
          .tileSprite(0, 0, w, 10, tile)
          .setOrigin(0.5, 0)
          .setTileScale(1, 1)
          .setScale(BAKED_SCALE)
          .setDepth(depth)
          .setVisible(false),
      );
      this._knots.push(
        scene.add
          .image(0, 0, knot)
          .setScale(BAKED_SCALE)
          .setDepth(depth + 0.1)
          .setVisible(false),
      );
    }
  }

  /** Ropes from two points at the top (`px`, `topY`) down to the seat at (`x`, `y`) for a body of `size`. */
  draw(px: number, topY: number, x: number, y: number, size: number): void {
    for (let i = 0; i < ROPES; i++) {
      const side = i === 0 ? -1 : 1;
      const ax = px + side * size * R.topSpread * 0.5;
      const bx = x + side * size * R.seatSpread;
      const by = y - size * R.seatRise;
      const dx = bx - ax;
      const dy = by - topY;
      const len = Math.hypot(dx, dy);
      const r = this._ropes[i];
      r.setPosition(ax, topY)
        .setRotation(Math.atan2(-dx, dy))
        .setSize(r.width, len / BAKED_SCALE)
        .setVisible(true);
      this._knots[i].setPosition(bx, by).setVisible(true);
    }
  }

  clear(): void {
    for (const o of [...this._ropes, ...this._knots]) o.setVisible(false);
  }

  destroy(): void {
    for (const o of [...this._ropes, ...this._knots]) o.destroy();
  }
}

/**
 * What a strike looks like on a struck instrument, as baked, pooled pictures: the impact strokes
 * (two short curved strokes over the ring that say "tap here"), the jump an instrument makes
 * when struck (a quick squash and a swell), and the burst of four short lines round it. A
 * PERFECT strike is bigger. The strokes are also what the beat flashes on every struck
 * instrument's ring, and what each tap of the hint hand sends out.
 */

import Phaser from 'phaser';

import { InstrumentMount } from '../../entities/spinner/InstrumentMount';
import type { Spinner } from '../../entities/spinner/Spinner';
import { strokeArc } from '../../utils/cheapShapes';
import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';

export const IMPACT_MARK_KEY = 'show-impact-marks';
const LINES_KEY = 'show-strike-lines';
const DEG = Math.PI / 180;
/** The two strokes: their arc's centre and radius in the texture, and the angles each spans (degrees from east, y down). */
const MARKS = {
  half: 40,
  cx: 0,
  cy: 18,
  radius: 24,
  left: [-145, -118],
  right: [-62, -35],
  stroke: 5,
  outline: 4,
} as const;
/** The four short lines: the texture's half size, the radii they run between and their width. */
const LINES = { half: 40, from: 24, to: 38, stroke: 4, outline: 3 } as const;
const DEPTH = 41;
const POOL = 16;
/** The jump: how far the picture swells, how far it squashes, and how long it takes to settle, ms. */
const JUMP = {
  swell: 1.12,
  perfectSwell: 1.3,
  squash: 0.14,
  perfectSquash: 0.24,
  ms: 240,
} as const;
/** The burst of lines: how far out they start, how far they grow to (x the ring), life in ms. */
const BURST = { from: 1, to: 1.55, perfectTo: 1.9, ms: 260 } as const;
/** How far above an instrument's ring the strokes stand. */
export const MARK_RISE = 22;
const MARK_LIFE_MS = 300;

/** Bakes the strokes and the four lines (once). */
export function ensureStrikeTextures(scene: Phaser.Scene): void {
  bakeGraphics(scene, IMPACT_MARK_KEY, MARKS.half, (g) => {
    for (const [from, to] of [MARKS.left, MARKS.right]) {
      for (const [width, colour] of [
        [MARKS.stroke + MARKS.outline, COLOUR.ink],
        [MARKS.stroke, COLOUR.sunnyGold],
      ] as const) {
        g.lineStyle(width, colour, 1);
        strokeArc(g, MARKS.cx, MARKS.cy, MARKS.radius, from * DEG, to * DEG);
      }
    }
  });
  bakeGraphics(scene, LINES_KEY, LINES.half, (g) => {
    for (const [width, colour] of [
      [LINES.stroke + LINES.outline, COLOUR.ink],
      [LINES.stroke, COLOUR.sunnyGold],
    ] as const) {
      g.lineStyle(width, colour, 1);
      for (let i = 0; i < 4; i++) {
        const angle = (45 + i * 90) * DEG;
        g.beginPath();
        g.moveTo(Math.cos(angle) * LINES.from, Math.sin(angle) * LINES.from);
        g.lineTo(Math.cos(angle) * LINES.to, Math.sin(angle) * LINES.to);
        g.strokePath();
      }
    }
  });
}

export class StrikeFx {
  private readonly _marks: Phaser.GameObjects.Image[] = [];
  private readonly _lines: Phaser.GameObjects.Image[] = [];
  private _nextMark = 0;
  private _nextLines = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    ensureStrikeTextures(_scene);
    for (let i = 0; i < POOL; i++) {
      this._marks.push(this._hidden(IMPACT_MARK_KEY));
      this._lines.push(this._hidden(LINES_KEY));
    }
  }

  /** `spinner` has been struck: it jumps (a squash and a swell) and four short lines burst round it; bigger for a PERFECT. */
  strike(spinner: Spinner, perfect: boolean): void {
    const scene = this._scene;
    const r = spinner.def.r * spinner.scaleX;
    for (const child of spinner.list) {
      if (!(child instanceof InstrumentMount)) continue;
      scene.tweens.killTweensOf(child);
      child.popScale = perfect ? JUMP.perfectSwell : JUMP.swell;
      child.squash = perfect ? JUMP.perfectSquash : JUMP.squash;
      scene.tweens.add({
        targets: child,
        popScale: 1,
        squash: 0,
        duration: JUMP.ms,
        ease: EASE.bouncy,
      });
    }
    const lines = this._take(this._lines, this._nextLines++);
    const end = perfect ? BURST.perfectTo : BURST.to;
    lines
      .setPosition(spinner.x, spinner.y)
      .setAlpha(1)
      .setScale((BAKED_SCALE * r) / LINES.to);
    scene.tweens.add({
      targets: lines,
      scale: (BAKED_SCALE * r * end) / LINES.to,
      alpha: 0,
      duration: BURST.ms,
      ease: EASE.standardOut,
      onComplete: () => lines.setVisible(false),
    });
  }

  /** The impact strokes flash over an instrument of radius `r` at (x, y): the hint hand's tap lands. */
  marks(x: number, y: number, r: number): void {
    const mark = this._take(this._marks, this._nextMark++);
    mark
      .setPosition(x, y - r - MARK_RISE)
      .setAlpha(1)
      .setScale(BAKED_SCALE * 1.2);
    this._scene.tweens.add({
      targets: mark,
      scale: BAKED_SCALE * 1.6,
      alpha: 0,
      duration: MARK_LIFE_MS,
      ease: EASE.standardOut,
      onComplete: () => mark.setVisible(false),
    });
  }

  /** Takes the pictures off the scene. */
  destroy(): void {
    for (const image of [...this._marks, ...this._lines]) image.destroy();
    this._marks.length = 0;
    this._lines.length = 0;
  }

  private _hidden(key: string): Phaser.GameObjects.Image {
    return this._scene.add.image(0, 0, key).setScale(BAKED_SCALE).setDepth(DEPTH).setVisible(false);
  }

  private _take(pool: Phaser.GameObjects.Image[], index: number): Phaser.GameObjects.Image {
    const image = pool[index % pool.length] as Phaser.GameObjects.Image;
    this._scene.tweens.killTweensOf(image);
    return image.setVisible(true);
  }
}

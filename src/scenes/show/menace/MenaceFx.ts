/**
 * What a menace looks like on screen: the red flash where it lands, the pulse of red at the
 * screen's edges and the small camera shake (the last two skipped on a slow device), the red ring
 * that pulses round every instrument being hurt, and the counter's flash (red when coins are
 * taken, gold when they come back). Every picture is baked once; the rings are a small pool of
 * images, nothing is redrawn per frame.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { addBaked, bakeGraphics, bakeGraphicsRect, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import { menacePulse } from './menaceRules';

/** The baked pictures. */
export const MENACE_KEY = {
  flash: 'menace-flash',
  edge: 'menace-edge',
  ring: 'menace-ring',
} as const;

const FLASH = {
  radius: 110,
  startScale: 0.4,
  endScale: 1.8,
  alpha: 0.85,
  ms: 360,
  depth: 62,
} as const;
/** The edge pulse: a red frame fading inward, shown at this peak opacity for this long. */
const EDGE = {
  halfWidth: 320,
  halfHeight: 180,
  steps: 9,
  alpha: 0.55,
  ms: 520,
  depth: 400,
} as const;
const SHAKE = { ms: 170, intensity: 0.004 } as const;
/** A ring's baked radius, how much bigger than the instrument it is drawn, and its width and pulse. */
const RING = { baseRadius: 100, gapPx: 12, width: 9, lowAlpha: 0.45, depth: 125 } as const;
/** The counter's flash: how big the number jumps and how long the colour stays. */
const COUNTER = { pop: 1.3, ms: 220, restoreMs: 260 } as const;

export class MenaceFx {
  private readonly _rings: Phaser.GameObjects.Image[] = [];
  private _edge: Phaser.GameObjects.Image | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGraphics(_scene, MENACE_KEY.flash, FLASH.radius, (g) => {
      for (let i = 6; i >= 1; i--) {
        g.fillStyle(COLOUR.danger, 0.16);
        g.fillCircle(0, 0, (FLASH.radius * i) / 6);
      }
    });
    bakeGraphics(_scene, MENACE_KEY.ring, RING.baseRadius + RING.width, (g) => {
      g.lineStyle(RING.width + 6, COLOUR.ink, 0.8);
      g.strokeCircle(0, 0, RING.baseRadius);
      g.lineStyle(RING.width, COLOUR.danger, 1);
      g.strokeCircle(0, 0, RING.baseRadius);
    });
    if (!LOW_POWER) {
      bakeGraphicsRect(_scene, MENACE_KEY.edge, EDGE.halfWidth, EDGE.halfHeight, (g) => {
        const step = 14;
        for (let i = 0; i < EDGE.steps; i++) {
          g.lineStyle(step, COLOUR.danger, 0.5 * (1 - i / EDGE.steps));
          const inset = i * step + step / 2;
          g.strokeRect(
            -EDGE.halfWidth + inset,
            -EDGE.halfHeight + inset,
            (EDGE.halfWidth - inset) * 2,
            (EDGE.halfHeight - inset) * 2,
          );
        }
      });
    }
  }

  /** A creature has landed at (x, y): a red flash there, a pulse of red at the edges, a little shake. */
  alarm(x: number, y: number): void {
    const scene = this._scene;
    const flash = scene.add
      .image(x, y, MENACE_KEY.flash)
      .setScale(BAKED_SCALE * FLASH.startScale)
      .setAlpha(FLASH.alpha)
      .setDepth(FLASH.depth);
    scene.tweens.add({
      targets: flash,
      scale: BAKED_SCALE * FLASH.endScale,
      alpha: 0,
      duration: FLASH.ms,
      onComplete: () => flash.destroy(),
    });
    if (LOW_POWER) return;
    const edge = (this._edge ??= scene.add
      .image(COVER_LEFT + COVER_WIDTH / 2, COVER_TOP + COVER_HEIGHT / 2, MENACE_KEY.edge)
      .setDisplaySize(COVER_WIDTH, COVER_HEIGHT)
      .setDepth(EDGE.depth)
      .setAlpha(0));
    scene.tweens.killTweensOf(edge);
    edge.setAlpha(EDGE.alpha);
    scene.tweens.add({ targets: edge, alpha: 0, duration: EDGE.ms });
    scene.cameras.main.shake(SHAKE.ms, SHAKE.intensity);
  }

  /** A gold flash at (x, y): a creature has been soaked away and its coins are coming back. */
  goldFlash(x: number, y: number): void {
    const scene = this._scene;
    const flash = scene.add
      .image(x, y, MENACE_KEY.flash)
      .setTint(COLOUR.sunnyGold)
      .setScale(BAKED_SCALE * FLASH.startScale)
      .setAlpha(FLASH.alpha)
      .setDepth(FLASH.depth);
    scene.tweens.add({
      targets: flash,
      scale: BAKED_SCALE * FLASH.endScale,
      alpha: 0,
      duration: FLASH.ms,
      onComplete: () => flash.destroy(),
    });
  }

  /** One frame: a pulsing red ring on each of `hurt` (instrument x, y and radius), the rest of the pool hidden. */
  rings(
    hurt: readonly { readonly x: number; readonly y: number; readonly radius: number }[],
    timeMs: number,
  ): void {
    const alpha = RING.lowAlpha + (1 - RING.lowAlpha) * menacePulse(timeMs);
    hurt.forEach((h, i) => {
      const ring = (this._rings[i] ??= addBaked(this._scene, MENACE_KEY.ring).setDepth(RING.depth));
      ring
        .setPosition(h.x, h.y)
        .setScale((BAKED_SCALE * (h.radius + RING.gapPx)) / RING.baseRadius)
        .setAlpha(alpha)
        .setVisible(true);
    });
    for (let i = hurt.length; i < this._rings.length; i++) this._rings[i]?.setVisible(false);
  }

  /** The coin counter flashes: red when coins are taken, gold when they come back. */
  flashCounter(text: Phaser.GameObjects.Text, gain: boolean): void {
    const scene = this._scene;
    // The counter may already be gone when a place is left with a creature still on stage.
    if (!text.active) return;
    text.setColor(gain ? COLOUR_HEX.sunnyGold : COLOUR_HEX.danger);
    scene.tweens.killTweensOf(text);
    scene.tweens.add({
      targets: text,
      scale: { from: COUNTER.pop, to: 1 },
      duration: COUNTER.ms,
    });
    scene.time.delayedCall(COUNTER.restoreMs, () => {
      if (text.active) text.setColor(COLOUR_HEX.ink);
    });
  }

  /** Takes the pictures away. */
  destroy(): void {
    for (const ring of this._rings) ring.destroy();
    this._edge?.destroy();
    for (const key of Object.values(MENACE_KEY)) {
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    }
  }
}

/** The power meter's pictures, each baked once (nothing is drawn in code per frame): the capsule, its gradient fill, the row tick, the pip, the sweet-spot band, the knob, the glow and the flash. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { METER } from './powermeter.data';
import { meterHeatOn } from '../meterheat/heatRules';

const W = METER.widthPx;
const WALL = METER.inkPx + METER.rimPx;
let KEYS = {} as Record<keyof typeof METER.keys, string>;

/** The bar's height on this screen. */
export const meterHeight = (): number => METER.heightPx[view.portrait ? 'tall' : 'wide'];

/** Half the bar's picture sizes, logical px. */
export const TICK_HALF = { w: W / 2 + METER.tickOverPx, h: 8 } as const;
export const KNOB_HALF = 32;

/** The texture keys on this screen (the tall and the wide bar are not the same size). */
export const meterKeys = (): Record<keyof typeof METER.keys, string> => {
  const h = meterHeight();
  const out = {} as Record<keyof typeof METER.keys, string>;
  for (const [k, v] of Object.entries(METER.keys)) out[k as keyof typeof METER.keys] = `${v}_${h}`;
  return out;
};

/** Shades between two colours, 0..1. */
function mix(a: number, b: number, k: number): number {
  const ch = (s: number): number => {
    const x = (a >> s) & 255;
    const y = (b >> s) & 255;
    return Math.round(x + (y - x) * k);
  };
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

function bakeFrame(scene: Phaser.Scene, h: number): void {
  bakeGraphicsRect(scene, KEYS.frame, W / 2 + 6, h / 2 + 6, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillRoundedRect(-W / 2 + 3, -h / 2 + 6, W, h, METER.cornerPx);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-W / 2, -h / 2, W, h, METER.cornerPx);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
      -W / 2 + METER.inkPx,
      -h / 2 + METER.inkPx,
      W - METER.inkPx * 2,
      h - METER.inkPx * 2,
      METER.cornerPx - METER.inkPx,
    );
    g.fillStyle(0x2b2e4d, 1).fillRoundedRect(
      -W / 2 + WALL,
      -h / 2 + WALL,
      W - WALL * 2,
      h - WALL * 2,
      Math.max(2, METER.cornerPx - WALL),
    );
  });
}

/**
 * The fill is two pictures: a gold foot and a body of straight gradient (gold at the
 * foot to hot orange at the top, with a light stripe down one side) that is stretched to the level, so
 * the liquid's top is a flat edge like a thermometer's.
 */
function bakeFill(scene: Phaser.Scene, h: number): void {
  const w = W - WALL * 2;
  const run = h - WALL * 2 - METER.footPx;
  bakeGraphicsRect(scene, KEYS.fill, w / 2, run / 2, (g) => {
    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const k = i / (steps - 1);
      // With the heat the liquid is tinted per frame, so it is baked pale and a touch shaded toward the top.
      const colour = meterHeatOn()
        ? mix(0xffffff, 0xe6e6e6, k)
        : mix(COLOUR.sunnyGold, COLOUR.heatOrange, k);
      g.fillStyle(colour, 1).fillRect(
        -w / 2,
        run / 2 - (run * (i + 1)) / steps - 0.6,
        w,
        run / steps + 1.2,
      );
    }
    g.fillStyle(0xffffff, 0.38).fillRoundedRect(-w / 2 + 5, -run / 2 + 6, 6, run - 12, 3);
  });
  bakeGraphicsRect(scene, KEYS.foot, w / 2, METER.footPx / 2, (g) => {
    g.fillStyle(meterHeatOn() ? 0xffffff : COLOUR.sunnyGold, 1).fillRoundedRect(
      -w / 2,
      -METER.footPx / 2,
      w,
      METER.footPx,
      5,
    );
    g.fillStyle(0xffffff, 0.38).fillRoundedRect(
      -w / 2 + 5,
      -METER.footPx / 2 + 3,
      6,
      METER.footPx - 6,
      3,
    );
  });
}

function bakeTick(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, KEYS.tick, TICK_HALF.w, TICK_HALF.h, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -TICK_HALF.w,
      -TICK_HALF.h,
      TICK_HALF.w * 2,
      TICK_HALF.h * 2,
      7,
    );
    g.fillStyle(0xffffff, 1).fillRoundedRect(
      -TICK_HALF.w + 3,
      -TICK_HALF.h + 3,
      (TICK_HALF.w - 3) * 2,
      (TICK_HALF.h - 3) * 2,
      4,
    );
  });
}

function bakePip(scene: Phaser.Scene): void {
  const r = METER.pipPx;
  bakeGraphicsRect(scene, KEYS.pip, r + 3, r + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r + 3);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, r);
  });
}

/** The sweet-spot band: a soft mint wash across the bar with a bright line top and bottom. */
function bakeSweet(scene: Phaser.Scene, h: number): void {
  const bh = Math.max(24, h * METER.sweetHalf);
  const w = W - WALL * 2;
  bakeGraphicsRect(scene, KEYS.sweet, w / 2 + 14, bh, (g) => {
    for (let i = 6; i >= 1; i--) {
      g.fillStyle(COLOUR.mintGreen, 0.16).fillRoundedRect(
        -w / 2 - 14 * (i / 6),
        -bh * (i / 6),
        w + 28 * (i / 6),
        bh * 2 * (i / 6),
        8,
      );
    }
    g.fillStyle(COLOUR.mintGreen, 0.8).fillRect(-w / 2, -bh * 0.8, w, 4);
    g.fillStyle(COLOUR.mintGreen, 0.8).fillRect(-w / 2, bh * 0.8 - 4, w, 4);
  });
}

/** The mint arrow beside the bar that points at where the nearest creature stands (it points toward the bar, from the right). */
function bakeArrow(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, KEYS.arrow, 22, 20, (g) => {
    const tri = (e: number): void => {
      g.fillTriangle(-18 - e, 0, 12 + e, -16 - e, 12 + e, 16 + e);
    };
    g.fillStyle(COLOUR.ink, 1);
    tri(5);
    g.fillStyle(COLOUR.mintGreen, 1);
    tri(0);
    g.fillStyle(0xffffff, 0.5).fillTriangle(-10, 0, 6, -10, 6, -4);
  });
}

/** The marker: a round white knob with a gold heart and a pointer toward the bar on its left. */
function bakeKnob(scene: Phaser.Scene): void {
  const r = 22;
  bakeGraphicsRect(scene, KEYS.knob, KNOB_HALF + 12, KNOB_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillCircle(0, 4, r + 6);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r + 6);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, r + 1);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, r - 5);
    g.fillStyle(0xffffff, 0.7).fillCircle(-5, -5, 5);
  });
}

function bakeGlow(scene: Phaser.Scene, key: string, h: number, grow: number): void {
  bakeGraphicsRect(scene, key, W / 2 + grow, h / 2 + grow, (g) => {
    for (let i = 8; i >= 1; i--) {
      const e = (grow * i) / 8;
      g.fillStyle(0xffffff, 0.09).fillRoundedRect(
        -W / 2 - e,
        -h / 2 - e,
        W + e * 2,
        h + e * 2,
        W / 2 + e,
      );
    }
  });
}

/** Bakes every picture (asking again is free). */
export function bakeMeter(scene: Phaser.Scene): void {
  KEYS = meterKeys();
  const h = meterHeight();
  bakeFrame(scene, h);
  bakeFill(scene, h);
  bakeTick(scene);
  bakePip(scene);
  bakeSweet(scene, h);
  bakeKnob(scene);
  bakeArrow(scene);
  bakeGlow(scene, KEYS.halo, h, 26);
  bakeGlow(scene, KEYS.flash, h, 44);
}

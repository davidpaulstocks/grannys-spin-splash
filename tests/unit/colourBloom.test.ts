import { describe, expect, it } from 'vitest';

import {
  REACH_IN_RADII,
  SETTLED_PX,
  WAVE_MAX_BLOTS,
  WAVE_MIN_BLOTS,
  WETNESS_REACH_MAX,
  blotScale,
  blotTarget,
  easeRadius,
  farthestCorner,
  revealRadius,
  smoothstep,
  waveBlots,
  wetnessReach,
} from '../../src/scenes/show/bloomRules';
import {
  GRAPHITE_RGB,
  MAP_LOOK,
  PAPER_RGB,
  SHOW_LOOK,
  sketchPixel,
  toSketch,
} from '../../src/scenes/show/sketch';

describe('blot radius', () => {
  it('follows charge and wetness, and is nothing when dry or silent', () => {
    expect(blotTarget(0, 1, 60)).toBe(0);
    expect(blotTarget(1, 0, 60)).toBe(0);
    expect(blotTarget(1, 1, 60)).toBeCloseTo(60 * REACH_IN_RADII * WETNESS_REACH_MAX);
    expect(blotTarget(0.5, 0.5, 60)).toBeLessThan(blotTarget(1, 0.5, 60));
    expect(blotTarget(1, 0.25, 60)).toBeLessThan(blotTarget(1, 0.75, 60));
  });

  it('wetness reach rises smoothly from nothing', () => {
    expect(wetnessReach(0)).toBe(0);
    expect(wetnessReach(0.5)).toBeGreaterThan(0.5);
    expect(wetnessReach(2)).toBe(WETNESS_REACH_MAX);
  });

  it('smoothstep is flat at both ends', () => {
    expect(smoothstep(-1)).toBe(0);
    expect(smoothstep(0.5)).toBe(0.5);
    expect(smoothstep(3)).toBe(1);
  });
});

describe('spreading and shrinking', () => {
  it('spreads faster than it shrinks and never overshoots', () => {
    const grown = easeRadius(0, 100, 100) - 0;
    const shrunk = 100 - easeRadius(100, 0, 100);
    expect(grown).toBeGreaterThan(shrunk);
    expect(easeRadius(0, 100, 100000)).toBe(100);
    expect(easeRadius(100, 0, 100000)).toBe(0);
    expect(easeRadius(50, 50, 16)).toBe(50);
  });

  it('settles on the target once within a fraction of a pixel', () => {
    expect(easeRadius(99.9, 100, 1)).toBe(100);
    expect(Math.abs(easeRadius(90, 100, 16) - 100)).toBeGreaterThan(SETTLED_PX);
  });

  it('the finale blends every blot to cover the picture', () => {
    expect(revealRadius(40, 0, 900)).toBe(40);
    expect(revealRadius(40, 1, 900)).toBe(900);
    expect(revealRadius(40, 0.5, 900)).toBeGreaterThan(40);
  });
});

describe('the splash wave', () => {
  it('is a ring that grows across the picture and is gone at the ends', () => {
    expect(waveBlots(0, 640, 360, 800)).toEqual([]);
    expect(waveBlots(1, 640, 360, 800)).toEqual([]);
    const early = waveBlots(0.3, 640, 360, 800);
    const late = waveBlots(0.7, 640, 360, 800);
    const ringAt = (blots: ReturnType<typeof waveBlots>): number => {
      const b = blots[0];
      return b ? Math.hypot(b.x - 640, b.y - 360) : 0;
    };
    expect(ringAt(late)).toBeGreaterThan(ringAt(early));
  });

  it('keeps the blot count between the bounds', () => {
    for (const p of [0.05, 0.3, 0.6, 0.95]) {
      const n = waveBlots(p, 0, 0, 1500).length;
      expect(n).toBeGreaterThanOrEqual(WAVE_MIN_BLOTS);
      expect(n).toBeLessThanOrEqual(WAVE_MAX_BLOTS);
    }
    expect(waveBlots(0.6, 0, 0, 1500, 10).length).toBeLessThanOrEqual(10);
  });

  it('finds how far a wave must go to cross a rectangle', () => {
    expect(farthestCorner(0, 0, 0, 0, 300, 400)).toBe(500);
    expect(farthestCorner(150, 200, 0, 0, 300, 400)).toBe(250);
  });
});

describe('scaling a baked blot', () => {
  it('scales its body to the wanted radius in the mask', () => {
    // body 80 logical px, baked at density 2 (scale 0.5), mask at 0.75: radius 120 -> 120*0.75*0.5/80
    expect(blotScale(120, 80, 0.75, 0.5)).toBeCloseTo(0.5625);
    expect(blotScale(120, 0, 0.75, 0.5)).toBe(0);
  });
});

describe('the pencil sketch', () => {
  it('white becomes paper and black becomes light graphite, never darker than graphite', () => {
    expect(sketchPixel(255, 255, 255)).toEqual([...PAPER_RGB]);
    const dark = sketchPixel(0, 0, 0);
    for (let i = 0; i < 3; i++) {
      expect(dark[i]).toBeLessThan(PAPER_RGB[i] as number);
      expect(dark[i]).toBeGreaterThan(GRAPHITE_RGB[i] as number);
    }
  });

  it('removes colour: a vivid red and a vivid blue of the same brightness sketch alike', () => {
    const red = sketchPixel(200, 40, 40);
    const grey = sketchPixel(95, 95, 95);
    const spread = Math.max(...red) - Math.min(...red);
    const paperSpread = Math.max(...PAPER_RGB) - Math.min(...PAPER_RGB);
    expect(spread).toBeLessThanOrEqual(paperSpread);
    expect(Math.abs(red[0] - grey[0])).toBeLessThan(20);
  });

  it('lowers contrast: the sketch of black is far paler than black', () => {
    expect(sketchPixel(0, 0, 0)[0]).toBeGreaterThan(80);
  });

  it('converts a whole pixel array in place and keeps alpha', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 128]);
    toSketch(data);
    expect(data[3]).toBe(255);
    expect(data[7]).toBe(128);
    expect(data[4]).toBe(PAPER_RGB[0]);
    expect(data[0]).toBeLessThan(PAPER_RGB[0]);
  });
});

describe('the map sketch look', () => {
  it('the default look is the Show look, unchanged', () => {
    expect(sketchPixel(60, 90, 120)).toEqual([...sketchPixel(60, 90, 120, SHOW_LOOK)]);
  });

  it('the map look draws darker lines than the Show look and keeps paper white', () => {
    expect(sketchPixel(255, 255, 255, MAP_LOOK)).toEqual([...PAPER_RGB]);
    expect(sketchPixel(0, 0, 0, MAP_LOOK)[0]).toBeLessThan(sketchPixel(0, 0, 0)[0]);
    expect(sketchPixel(110, 110, 110, MAP_LOOK)[0]).toBeLessThan(sketchPixel(110, 110, 110)[0]);
  });

  it('the map look reaches graphite at black', () => {
    expect([...sketchPixel(0, 0, 0, MAP_LOOK)]).toEqual([...MAP_LOOK.graphite]);
  });

  it('toSketch takes a look', () => {
    const a = new Uint8ClampedArray([0, 0, 0, 255]);
    const b = new Uint8ClampedArray([0, 0, 0, 255]);
    toSketch(a);
    toSketch(b, MAP_LOOK);
    expect(b[0]).toBeLessThan(a[0] as number);
  });
});

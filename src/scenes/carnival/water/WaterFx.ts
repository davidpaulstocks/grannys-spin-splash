/** The water bomb's pooled effects: its burst (crown, droplets, a stain that stays on the target, drips) and the puddle of a miss. (In flight it is drawn by projlook/.) */

import { lifeSplash } from '../../../r3d/look/life/lifeBus';
import { rowAt } from '../onebomb/oneAir';
import { PUDDLE_DEPTH } from '../onebomb/onebomb.weight.data';
import { veil } from '../onebomb/veil';
import { gardenSound } from '../../../audio/garden/gardenSound';
import { ONE_FX, ONE_MISS } from '../onebomb/onebomb.data';
import { oneBombNow, oneFew } from '../onebomb/onebombRules';
import type { Burst } from '../hitfeel/HitFeel';
import { FX_ART } from '../hitfeel/fxArt.data';
import { fxReady } from '../hitfeel/fxLoad';
import { MARK, MISS_CROWN } from '../hitfeel/hitfeel.data';
import { hitfeelOn } from '../hitfeel/hitState';
import { CALM_FX } from '../calm/calm.data';
import { fewer } from '../calm/calmRules';
import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { waterSound } from '../../../audio/WaterSound';
import { lowFeel } from '../../../systems/feelTier';
import { lightFx } from '../../../systems/lightFx';
import { ART } from '../carnivalArt';
import { CAPS, CROWN, DROPS, PUDDLE } from './waterBomb.data';
import { dropCount, splatScale } from './waterBombRules';
import { Stains } from './Stains';
import { makeBits, moveBits, startBit, stopBit, takeBit, type Anchor, type Bit } from './waterBits';
import { WATER_ART, bakeWaterArt } from './waterTextures';

/** Above the Gong (40, 41), its frame and every prop (up to 23), under the text (60). */
const DEPTH = 46;
export type { Anchor };

/** What the anchor of a burst is, where it is a creature. */
type Struck = Anchor & { isBoss?: boolean; alive?: boolean; state?: string };
const gone = (a: Struck): boolean => a.alive === false || (a.state ?? 'live') !== 'live';

interface Spread {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly tint: number;
  readonly size: number;
  readonly k: number;
  readonly anchor: Anchor | null;
}

export class WaterFx {
  private readonly _drops: Bit[];
  private readonly _trail: Bit[];
  private readonly _stains: Stains;
  private readonly _crowns: Bit[];
  private readonly _puddles: Bit[];
  private readonly _low = lowFeel();
  private _waiting: (Burst & { whole(): void }) | null = null;

  constructor(scene: Phaser.Scene) {
    bakeWaterArt(scene);
    const mk = (key: string, n: number, depth: number): Bit[] => makeBits(scene, key, n, depth);
    this._drops = mk(ART.droplet, this._low ? CAPS.dropsLow : CAPS.drops, DEPTH + 1);
    this._trail = mk(ART.droplet, this._low ? CAPS.trailLow : CAPS.trail, DEPTH - 1);
    this._stains = new Stains(scene, DEPTH, this._trail);
    this._crowns = mk(WATER_ART.crown, CAPS.crowns, DEPTH + 1);
    this._puddles = mk(WATER_ART.puddle, CAPS.puddles, DEPTH - 2);
  }

  /** The bomb burst at (x, y): `angle` is the way it was flying, `anchor` the target it stains. */
  burst(
    x: number,
    y: number,
    angle: number,
    chain: number,
    tint: number,
    size: number,
    anchor: Anchor | null,
  ): void {
    lifeSplash(x, y, chain, size);
    const k = splatScale(chain, size);
    const crown = (): void => this._crown(x, y, tint, k * CROWN.baseScale);
    const n = oneFew(fewer(dropCount(chain, lightFx()), CALM_FX.drops), ONE_FX.drops);
    const spread = (drops: number): void =>
      this._spread({ x, y, angle, tint, size, k, anchor }, drops);
    // On a creature the blow's own splat is the burst; what it breaks into waits for the hold (`hitfeel/`).
    if (anchor && !(anchor as Struck).isBoss && hitfeelOn()) {
      this._settle();
      this._waiting = { id: anchor.id, tint, spread, whole: () => (crown(), spread(n)) };
      return;
    }
    crown();
    spread(n);
  }

  /** The burst waiting on creature `id`, handed over once. */
  takeBurst(id: number): Burst | null {
    const w = this._waiting;
    if (!w || w.id !== id) return null;
    this._waiting = null;
    return w;
  }

  /** A burst nobody took (it landed on something with no blow of its own) goes off as it always did. */
  private _settle(): void {
    this._waiting?.whole();
    this._waiting = null;
  }

  private _spread({ x, y, angle, tint, size, k, anchor }: Spread, n: number): void {
    if (anchor && !gone(anchor)) this._stains.add(x, y, tint, k, anchor);
    const row = anchor && rowAt(anchor.y);
    if (row && !row.fence) this._puddle(x, row.y, tint, size, hitfeelOn());
    const back = angle + Math.PI;
    for (let i = 0; i < n; i++) {
      const b = takeBit(this._drops);
      if (!b) break;
      const toBack = Math.random() < DROPS.backShare;
      const a = toBack
        ? back + (Math.random() - 0.5) * 2 * DROPS.backSpread
        : Math.random() * Math.PI * 2;
      const sp = DROPS.speedMin + Math.random() * (DROPS.speedMax - DROPS.speedMin);
      startBit(b, x, y, tint, DROPS.lifeMin + Math.random() * (DROPS.lifeMax - DROPS.lifeMin));
      Object.assign(b, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 140,
        g: DROPS.gravity,
        s0: (0.9 + Math.random() * 0.9) * Math.min(1.5, k),
        s1: 0.2,
        rot: 0,
        spin: 0,
        a0: 1,
      });
    }
  }

  /** A bomb that hit nothing: a small crown and a puddle ring where it burst, and a soft splash. */
  miss(x: number, y: number, tint: number, size: number, fence = false): void {
    const one = oneBombNow();
    const less = hitfeelOn() ? MISS_CROWN : 1;
    this._crown(x, y, tint, (one ? ONE_MISS.crown : 0.6) * size * less);
    if (one && !fence) this._puddle(x, y, tint, size);
    const p = one ? null : takeBit(this._puddles);
    if (p) {
      startBit(p, x, y + 8, tint, PUDDLE.lifeS);
      Object.assign(p, {
        vx: 0,
        vy: 0,
        g: 0,
        s0: PUDDLE.startScale * PUDDLE.missScale,
        s1: PUDDLE.endScale * PUDDLE.missScale * size,
        rot: 0,
        spin: 0,
        a0: 0.9,
      });
    }
    const drops = one ? (lightFx() ? ONE_MISS.dropsLow : ONE_MISS.drops) : lightFx() ? 2 : 4;
    for (let i = 0; i < drops; i++) {
      const b = takeBit(this._drops);
      if (!b) break;
      startBit(b, x, y, tint, 0.45);
      Object.assign(b, {
        vx: (Math.random() - 0.5) * 260,
        vy: -140 - Math.random() * 160,
        g: DROPS.gravity,
        s0: 0.9,
        s1: 0.2,
        rot: 0,
        spin: 0,
        a0: 1,
      });
    }
    waterSound.splash((x / 1280) * 2 - 1);
    if (one && !fence) gardenSound.plop();
  }

  /** One bomb a throw: the water lies on the lawn, on the row the bomb came down on. `hit`: it broke on a creature, and leaves a painted wet mark. */
  private _puddle(x: number, y: number, tint: number, size: number, hit = false): void {
    const p = takeBit(this._puddles);
    if (!p) return;
    startBit(p, x, y, tint, ONE_MISS.lifeS);
    p.img.setDepth(PUDDLE_DEPTH).setTexture(WATER_ART.puddle);
    if (hit) this._mark(p, x, y, size);
    if (hit && p.img.texture.key === FX_ART.mark.key) return;
    Object.assign(p, {
      vx: 0,
      vy: 0,
      g: 0,
      s0: PUDDLE.startScale * PUDDLE.missScale,
      s1: PUDDLE.endScale * PUDDLE.missScale * ONE_MISS.ring * size,
      rot: 0,
      spin: 0,
      a0: 0.9 * veil(x, y),
    });
  }

  /** Dresses a puddle as a painted wet mark, if the painting is in. */
  private _mark(p: Bit, x: number, y: number, size: number): void {
    const art = FX_ART.mark;
    if (!fxReady(p.img.scene, art)) return;
    p.img.setTexture(art.key, Math.floor(Math.random() * art.frames));
    const k = (size * MARK.wide) / art.frameWidth / BAKED_SCALE;
    const still = { vx: 0, vy: 0, g: 0, rot: 0, spin: 0 };
    Object.assign(p, still, {
      max: MARK.lifeS,
      s0: k * MARK.from,
      s1: k,
      a0: MARK.alpha * veil(x, y),
    });
  }

  /** A single drop shed by the pouch balloon. */
  drip(x: number, y: number, tint: number): void {
    const b = takeBit(this._trail);
    if (!b) return;
    startBit(b, x + (Math.random() - 0.5) * 14, y + 8, tint, 0.45);
    Object.assign(b, {
      vx: (Math.random() - 0.5) * 30,
      vy: 40,
      g: 800,
      s0: 0.8,
      s1: 0.2,
      rot: 0,
      spin: 0,
      a0: 1,
    });
  }

  private _crown(x: number, y: number, tint: number, scale: number): void {
    const b = takeBit(this._crowns);
    if (!b) return;
    startBit(b, x, y, tint, CROWN.lifeS);
    Object.assign(b, {
      vx: 0,
      vy: 0,
      g: 0,
      s0: CROWN.startScale * scale,
      s1: CROWN.endScale * scale,
      rot: Math.random() * 6,
      spin: 0.8,
      a0: 0.95,
    });
  }

  /** Steps every bit by `dt` real seconds. */
  update(dt: number): void {
    this._settle();
    for (const pool of [this._drops, this._trail, this._crowns, this._puddles]) moveBits(pool, dt);
    this._stains.update(dt);
  }

  /** Hides everything. */
  clear(): void {
    for (const pool of [this._drops, this._trail, this._stains.all, this._crowns, this._puddles])
      for (const b of pool) stopBit(b);
  }

  destroy(): void {
    for (const pool of [this._drops, this._trail, this._stains.all, this._crowns, this._puddles])
      for (const b of pool) b.img.destroy();
  }
}

/**
 * What a hit leaves at the contact point: a brief soft light in the water's colour (a see-through glow, a
 * bright core, a starburst), a shockwave ring, droplets flung off the target the way the bomb was going
 * and a camera nudge. A slow phone gets a smaller ring and no light. All pooled and baked.
 */

import { hitfeelOn } from '../hitfeel/hitState';
import { oneBombNow } from '../onebomb/onebombRules';
import Phaser from 'phaser';

import { lowFeel } from '../../../systems/feelTier';
import { ART } from '../carnivalArt';
import { makeBits, moveBits, type Bit } from '../water/waterBits';
import { splashRing } from '../standins/paintedWater';
import { bakeGlowArt, CORE_R, GLOW_ART, GLOW_R, STREAK_R } from './glowArt';
import { CAPS, IMPACT_TINT, LIGHT, LIGHT_TINT, NUDGE, SHOCK, SPRAY } from './impact.data';
import { CALM_FX } from '../calm/calm.data';
import { fewer } from '../calm/calmRules';
import { killGlowPx, nudgeAmount, sprayCount } from './impactRules';
import { SOAK_GOLD } from './soak.data';
import { SoakFx } from './SoakFx';

/** Above the stains (46) and the burst's crown (47), under the text (60). */
const DEPTH = 48;
/** The shockwave ring picture's radius, px. */
const RING_R = 60;

export class ImpactFx {
  /** The soak of a target that takes more than one splash: its wet look, drop row and stars. */
  readonly soak: SoakFx;
  private readonly _spray: Bit[];
  private readonly _rings: Bit[];
  private readonly _glows: Bit[];
  private readonly _cores: Bit[];
  private readonly _streaks: Bit[];
  private readonly _all: Bit[][];
  private readonly _low = lowFeel();

  constructor(private readonly _scene: Phaser.Scene) {
    bakeGlowArt(_scene);
    const lit = (key: string): Bit[] => {
      const pool = makeBits(_scene, key, this._low ? 0 : CAPS.lights, DEPTH + 1);
      for (const b of pool) b.img.setBlendMode(Phaser.BlendModes.ADD);
      return pool;
    };
    this._spray = makeBits(_scene, ART.droplet, this._low ? CAPS.sprayLow : CAPS.spray, DEPTH);
    this._rings = makeBits(_scene, splashRing(ART.ring), CAPS.rings, DEPTH - 1);
    this._glows = lit(GLOW_ART.glow);
    this._cores = lit(GLOW_ART.core);
    this._streaks = lit(GLOW_ART.streaks);
    this._all = [this._spray, this._rings, this._glows, this._cores, this._streaks];
    this.soak = new SoakFx(_scene);
  }

  private _start(
    pool: Bit[],
    x: number,
    y: number,
    tint: number,
    max: number,
    s0 = 1,
    s1 = 1,
    a0 = 1,
  ): Bit | null {
    const b = pool.find((q) => !q.on);
    if (!b) return null;
    Object.assign(b, { on: true, t: 0, max, ref: null, drip: 0, vx: 0, vy: 0, g: 0, s0, s1, a0 });
    b.rot = 0;
    b.spin = 0;
    b.img.setPosition(x, y).setTint(tint).setAlpha(a0).setScale(0).setVisible(true);
    return b;
  }

  /** The light of an impact `px` across at (x, y): glow, core and (for a kill) the starburst. Nothing on a slow phone. */
  private _light(x: number, y: number, px: number, tint: number, burst: boolean): void {
    if (this._low) return;
    const g = px / (GLOW_R * 2);
    this._start(this._glows, x, y, tint, LIGHT.lifeS, g * LIGHT.from, g, LIGHT.glowAlpha);
    const c = (px * LIGHT.coreShare) / (CORE_R * 2);
    this._start(this._cores, x, y, LIGHT.coreTint, LIGHT.lifeS, c * 0.7, c, LIGHT.coreAlpha);
    if (!burst) return;
    const s = (px * LIGHT.streakShare) / (STREAK_R * 2);
    const b = this._start(
      this._streaks,
      x,
      y,
      tint,
      LIGHT.streakLifeS,
      s * 0.3,
      s,
      LIGHT.streakAlpha,
    );
    if (b) b.rot = Math.random() * Math.PI;
  }

  /** The light's colour for a hit drawn in `tint`: the water's blue unless the hit brought its own (a bullseye's gold). */
  private _lightTint(tint: number): number {
    return tint === IMPACT_TINT ? LIGHT_TINT : tint;
  }

  /** The shockwave's colour: a light water blue, never white (a hit's own colour is kept). */
  private _ringTint(tint: number): number {
    return tint === IMPACT_TINT ? SHOCK.tint : tint;
  }

  /**
   * A hit of `strength` at (x, y), the bomb having flown along (dx, dy): a small light, shockwave, spray off the
   * target in that direction, and a camera nudge.
   */
  hit(x: number, y: number, dx: number, dy: number, strength: number, tint: number): void {
    // The blow's one splat is the hit (or, one bomb a throw, the bomb's own): no light, ring or spray over it.
    if (hitfeelOn() || oneBombNow()) return;
    this._light(x, y, LIGHT.hitPx * strength, this._lightTint(tint), false);
    const end = SHOCK.endScale * strength * (this._low ? SHOCK.lowRing : 1);
    this._start(
      this._rings,
      x,
      y,
      this._ringTint(tint),
      SHOCK.lifeS,
      SHOCK.startScale,
      end,
      SHOCK.alpha,
    );
    const len = Math.hypot(dx, dy) || 1;
    const base = Math.atan2(dy / len, dx / len);
    for (let i = 0; i < fewer(sprayCount(strength, this._low), CALM_FX.spray); i++) {
      const a = base + (Math.random() - 0.5) * 2 * SPRAY.spread;
      const sp =
        (SPRAY.speedMin + Math.random() * (SPRAY.speedMax - SPRAY.speedMin)) * Math.sqrt(strength);
      const b = this._start(
        this._spray,
        x,
        y,
        tint,
        SPRAY.lifeMin + Math.random() * (SPRAY.lifeMax - SPRAY.lifeMin),
        (0.8 + Math.random() * 0.9) * Math.min(1.5, strength),
        0.2,
      );
      if (!b) break;
      b.vx = Math.cos(a) * sp;
      b.vy = Math.sin(a) * sp - 90;
      b.g = SPRAY.gravity;
    }
    if (!this._low) this._scene.cameras.main.shake(NUDGE.ms, nudgeAmount(strength));
  }

  /** A target `size` px across was finished at (x, y) with the chain at `chain` (`gold` for a bullseye): its light, sized to it, and a shockwave around it. */
  kill(x: number, y: number, size: number, chain: number, gold = false): void {
    if (hitfeelOn()) return;
    const tint = gold ? SOAK_GOLD : IMPACT_TINT;
    if (!oneBombNow()) this._light(x, y, killGlowPx(size, chain), this._lightTint(tint), true);
    const end = ((size * LIGHT.ringShare) / (RING_R * 2)) * (this._low ? SHOCK.lowRing : 1);
    this._start(
      this._rings,
      x,
      y,
      this._ringTint(tint),
      SHOCK.lifeS,
      SHOCK.startScale,
      end,
      SHOCK.alpha,
    );
  }

  /** Steps every bit by `dt` real seconds. */
  update(dt: number): void {
    for (const pool of this._all) moveBits(pool, dt);
    this.soak.update(dt);
  }

  /** Hides everything. */
  clear(): void {
    for (const pool of this._all)
      for (const b of pool) {
        b.on = false;
        b.img.setVisible(false);
      }
    this.soak.clear();
  }

  destroy(): void {
    for (const pool of this._all) for (const b of pool) b.img.destroy();
    this.soak.destroy();
  }
}

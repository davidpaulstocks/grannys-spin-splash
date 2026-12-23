/**
 * WARM, READY and the charge (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 4.1, 4.2, 5.3): one additive
 * glow behind the launcher in her hands, in the colour of the next launcher's tier (the launcher
 * wants its successor), breathing on the band's beat and growing as the gold bar fills from 60%;
 * from 90% sparks rise off the fork's tips. Full, it flares and quickens (READY). After a catch it
 * glows at READY's strength in the new launcher's own colour until the power shot is spent. Dimmed
 * while something has the stage. One picture and a pool of eight sparks, all baked.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT, rigTuning } from '../../show/rig/rigRules';
import { ART } from '../carnivalArt';
import { READY, WARM } from './unlock.data';
import { UNLOCK_ART, bakeUnlockGlow } from './unlockArt';
import { warmth } from './unlockRules';

/** What the glow shows this frame. */
export interface GlowState {
  readonly mode: 'off' | 'warm' | 'ready' | 'charge';
  /** How full the gold bar is (WARM). */
  readonly share: number;
  readonly colour: number;
  readonly dimmed: boolean;
}

interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Where the launcher is: its muzzle and, when marked, its fork's tips. */
export interface RigSpot {
  readonly muzzle: Pt;
  readonly forks: { readonly l: Pt; readonly r: Pt } | null;
}

interface Spark {
  readonly img: Phaser.GameObjects.Image;
  t: number;
  x: number;
  y: number;
}

const TAU = Math.PI * 2;
const CHANNEL = 255;

/** `c` lifted `WARM.lift` of the way toward Cloud, so an added glow of a dark tier still shows. */
function lifted(c: number): number {
  const cloud = COLOUR.cloud;
  let out = 0;
  for (const shift of [16, 8, 0]) {
    const a = (c >> shift) & CHANNEL;
    const b = (cloud >> shift) & CHANNEL;
    out |= Math.round(a + (b - a) * WARM.lift) << shift;
  }
  return out;
}
/** Sparks come half as often on a phone. */
const LOW_POWER_SPARK_GAP = 2;

export class WarmGlow {
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _sparks: Spark[];
  private _t = 0;
  private _strength = 0;
  private _nextSpark = 0;
  private _side = 0;

  constructor(scene: Phaser.Scene) {
    bakeUnlockGlow(scene);
    this._glow = scene.add
      .image(0, 0, UNLOCK_ART.glow)
      .setDepth(WARM.depth)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._sparks = Array.from({ length: WARM.sparkCap }, () => ({
      img: scene.add
        .image(0, 0, ART.spark)
        .setDepth(WARM.sparkDepth)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false),
      t: -1,
      x: 0,
      y: 0,
    }));
  }

  /** The glow's alpha now (the debug read-out). */
  get alpha(): number {
    return this._glow.visible ? this._glow.alpha : 0;
  }

  /** One frame of real time, ms, showing `s` around the launcher at `rig`. */
  update(dtMs: number, s: GlowState, rig: RigSpot | null): void {
    this._t += dtMs;
    const target = this._target(s);
    const on = target > 0 && rig !== null;
    const step = (WARM.fadePerS * dtMs) / 1000;
    this._strength = on ? Math.min(1, this._strength + step) : Math.max(0, this._strength - step);
    this._paintGlow(s, rig, target);
    this._paintSparks(dtMs, s, rig);
  }

  /** The alpha the glow wants (before fading in), and so whether it is on at all. */
  private _target(s: GlowState): number {
    const dim = s.dimmed ? READY.dimShare : 1;
    if (s.mode === 'off') return 0;
    if (s.mode === 'warm') return warmth(s.share) * dim;
    return WARM.readyAlpha * dim;
  }

  private _paintGlow(s: GlowState, rig: RigSpot | null, target: number): void {
    const g = this._glow;
    if (this._strength <= 0 || !rig) return void g.setVisible(false);
    const h = view.height * (view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE);
    const rigH = h * rigTuning.boost;
    let radius = rigH * WARM.radiusShare;
    let alpha = target;
    if (s.mode === 'warm') {
      const b = this._breath();
      alpha += WARM.breathAlpha * b;
      radius *= 1 + WARM.breathScale * b;
    } else {
      alpha += WARM.readyWobble * Math.sin((this._t / 1000) * WARM.readyHz * TAU);
      radius *= WARM.readyScale;
    }
    g.setVisible(true)
      .setTint(lifted(s.colour))
      .setAlpha(Math.min(1, Math.max(0, alpha) * WARM.gain * this._strength))
      .setPosition(rig.muzzle.x, rig.muzzle.y + rigH * WARM.belowMuzzleShare)
      .setScale((BAKED_SCALE * radius) / WARM.artRadius);
  }

  /** -1 to 1 on the band's beat, or on a slow sine when no band is playing. */
  private _breath(): number {
    const phase = audioOrchestra.beatPhase();
    if (phase > 0) return Math.cos(phase * TAU);
    return Math.sin((this._t / WARM.fallbackBeatMs) * TAU);
  }

  private _paintSparks(dtMs: number, s: GlowState, rig: RigSpot | null): void {
    const fast = s.mode === 'ready' || s.mode === 'charge';
    const due = fast || (s.mode === 'warm' && s.share >= WARM.sparksFrom);
    const gap =
      (fast ? WARM.readySparkEveryMs : WARM.sparkEveryMs) * (LOW_POWER ? LOW_POWER_SPARK_GAP : 1);
    if (due && rig && !s.dimmed && this._t >= this._nextSpark) {
      this._nextSpark = this._t + gap;
      this._emit(rig, s.colour);
    }
    for (const sp of this._sparks) {
      if (sp.t < 0) continue;
      sp.t += dtMs;
      const k = sp.t / WARM.sparkMs;
      if (k >= 1) {
        sp.t = -1;
        sp.img.setVisible(false);
        continue;
      }
      sp.img
        .setPosition(sp.x, sp.y - WARM.sparkRisePx * k)
        .setAlpha(1 - k)
        .setRotation(k * Math.PI)
        .setScale(BAKED_SCALE * WARM.sparkScale * (1 - 0.5 * k));
    }
  }

  private _emit(rig: RigSpot, colour: number): void {
    const sp = this._sparks.find((x) => x.t < 0);
    if (!sp) return;
    this._side = 1 - this._side;
    const at = rig.forks ? (this._side ? rig.forks.l : rig.forks.r) : rig.muzzle;
    sp.t = 0;
    sp.x = at.x;
    sp.y = at.y;
    sp.img.setVisible(true).setTint(lifted(colour)).setPosition(at.x, at.y);
  }

  destroy(): void {
    this._glow.destroy();
    for (const sp of this._sparks) sp.img.destroy();
  }
}

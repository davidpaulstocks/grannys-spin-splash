/**
 * The shot's preview: an arc of small crisp beads marching gently toward where it lands, big and
 * bright by the launcher and smaller and fainter toward the target, ending at the landing reticle
 * (aim/Reticle); on a lock the brackets are the mark. A sling's pull also shows its gauge
 * (aim/PullGauge). All baked pictures in pools, re-textured only when a size changes bucket.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { isReady } from '../rig/slingFeelRules';
import { AIM_LOOK } from './aim/aimLook.data';
import { beadPic } from './aim/aimArt';
import { beadBucket, beadLook, mixColour } from './aim/aimLookRules';
import { PullGauge } from './aim/PullGauge';
import { Reticle } from './aim/Reticle';
import { CTL } from './controls.data';
import { LOCK_ART, LOCK_SCALE } from './lock/lockArt';
import { LockOn } from './lock/LockOn';
import type { LockTarget } from './lock/lockRules';
import { beadsAlong } from './previewRules';
import type { Pt } from './slingRules';
import { previewShare } from '../clarity/previewFade';
import { powerAim } from '../unlock/powerAim';
import { ghostAt } from '../depthcue/ghost';
import { marksLean } from '../hitfeel/throw/throwRules';
import { meterHook } from '../powermeter/meterHook';
import { aimFeed } from '../aimread2/aimFeed';

export const RING_KEY = 'ctl-end';
/** Radius of the small baked ring the fan's other landings wear, px. */
const END_RING_PX = 13;

export function bakeControlArt(scene: Phaser.Scene): void {
  // The fan's other landings: a small thin ring with a dot, drawn at its own size.
  bakeGraphics(scene, RING_KEY, END_RING_PX + 4, (g) => {
    g.lineStyle(AIM_LOOK.lineInk, COLOUR.ink, 0.9).strokeCircle(0, 0, END_RING_PX);
    g.lineStyle(AIM_LOOK.lineWhite, 0xffffff, 1).strokeCircle(0, 0, END_RING_PX);
    g.fillStyle(COLOUR.ink, 0.9).fillCircle(0, 0, 3.6);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 2.4);
  });
}

/** The pull behind a sling's preview (a scheme with no pull calls nothing). */
interface Look {
  tint: number;
  power: number;
  gauge?: { anchor: Pt; finger: Pt; full: number; fraction: number };
}

export class PreviewLine {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _bomb: Phaser.GameObjects.Image;
  private readonly _lock: LockOn;
  private readonly _reticle: Reticle;
  private readonly _gauge: PullGauge;
  private _look: Look | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeControlArt(_scene);
    const first = beadPic(_scene, AIM_LOOK.beadMaxPx);
    for (let i = 0; i < CTL.dotMax; i++)
      this._dots.push(_scene.add.image(0, 0, first.key).setDepth(CTL.dotDepth).setVisible(false));
    this._reticle = new Reticle(_scene, CTL.dotDepth);
    this._gauge = new PullGauge(_scene, CTL.dotDepth);
    this._lock = new LockOn(_scene);
    this._bomb = _scene.add
      .image(0, 0, LOCK_ART.bomb)
      .setScale(LOCK_SCALE)
      .setDepth(CTL.dotDepth + 1)
      .setVisible(false);
  }

  /**
   * The launcher's colour and the pull for the next `show`: the reticle tints and closes in with it,
   * and a sling's pull (`pull` with the press and the finger) draws its gauge. Used by one `show`.
   */
  look(
    tint: number,
    pull: { power: number; full?: number; fraction?: number },
    anchor?: Pt,
    finger?: Pt,
  ): void {
    const gauge =
      anchor && finger && pull.full
        ? { anchor, finger, full: pull.full, fraction: pull.fraction ?? 0 }
        : undefined;
    this._look = { tint, power: pull.power, ...(gauge ? { gauge } : {}) };
  }

  /** Draws the line along `points`; `hot` tints it gold (it reaches something), `strength` 0..1 fades it. */
  show(
    points: readonly Pt[],
    end: Pt,
    hot: boolean,
    timeMs: number,
    strength = 1,
    endRadius = 0,
    locks: readonly LockTarget[] = [],
  ): void {
    const look = this._look ?? { tint: 0xffffff, power: strength };
    // Gold is the reward of a real pull: a scheme that sent no pull never shows it.
    const ready = !!this._look && isReady(look.power);
    this._look = null;
    // On a lock the arc ends on the creature's centre with the little bomb, and no reticle: the brackets are the mark.
    const main = locks[0];
    const onBody = !!main && Math.hypot(end.x - main.x, end.y - main.y) < 8;
    this._lock.set(locks);
    // With the depth cue the lawn's mark is the target: the arc ends in a ghost of the bomb itself.
    const ghost = ghostAt(hot, onBody);
    this._bomb.setVisible(onBody || !!ghost).setPosition(end.x, end.y);
    if (ghost) this._bomb.setScale(ghost.scale).setAlpha(ghost.alpha).setTint(ghost.tint);
    else this._bomb.setScale(LOCK_SCALE).setAlpha(1).clearTint();
    if (ghost) this._reticle.hide();
    else if (onBody && !powerAim.zoneOnLock) this._reticle.hide();
    else
      this._reticle[onBody ? 'zoneOnly' : 'show']({
        x: end.x,
        y: end.y,
        power: look.power,
        ready,
        tint: look.tint,
        hot,
        splash: endRadius,
        alpha: 0.6 + 0.4 * strength,
        ms: timeMs,
      });
    Object.assign(aimFeed, { points, end, locks });
    this._beads(points, end, hot, timeMs, strength, onBody || ghost ? 14 : this._reticle.radius);
    this._drawGauge(look, ready);
  }

  private _beads(
    points: readonly Pt[],
    end: Pt,
    hot: boolean,
    timeMs: number,
    strength: number,
    clear: number,
  ): void {
    if (aimFeed.owns) return void this._dots.forEach((d) => d.setVisible(false));
    const march = LOW_POWER ? 0 : (timeMs / 1000) * AIM_LOOK.marchPxS;
    const { beads, total } = beadsAlong(points, CTL.dotGapPx, march, CTL.dotMax);
    const stopAt = clear + AIM_LOOK.beadClearPx;
    this._dots.forEach((d, i) => {
      const p = beads[i];
      if (!p || Math.hypot(p.x - end.x, p.y - end.y) < stopAt) return void d.setVisible(false);
      const b = beadLook(p.d, total);
      const pic = beadPic(this._scene, beadBucket(b.r));
      const f = total > 0 ? p.d / total : 0;
      d.setTexture(pic.key)
        .setScale((pic.scale * b.r) / beadBucket(b.r))
        .setVisible(true)
        .setPosition(p.x, p.y)
        .setTint(hot ? mixColour(0xffffff, COLOUR.sunnyGold, 0.35 + 0.65 * f) : 0xffffff)
        .setAlpha(b.alpha * strength * previewShare(f));
    });
  }

  private _drawGauge(look: Look, ready: boolean): void {
    const g = marksLean() ? undefined : look.gauge;
    if (!g) return this._gauge.hide();
    meterHook.live?.pulling(g.anchor.x);
    this._gauge.show({
      x: g.anchor.x,
      y: g.anchor.y,
      angle: Math.atan2(g.finger.y - g.anchor.y, g.finger.x - g.anchor.x),
      full: g.full,
      fraction: g.fraction,
      power: look.power,
      ready,
      tint: look.tint,
    });
  }

  /** The shot is fired: any lock flashes and fades where it stands. */
  fired(): void {
    this._lock.fired();
  }

  hide(): void {
    for (const d of this._dots) d.setVisible(false);
    this._reticle.hide();
    this._gauge.hide();
    this._bomb.setVisible(false);
    this._lock.set([]);
  }

  destroy(): void {
    this._lock.destroy();
    this._bomb.destroy();
    for (const d of this._dots) d.destroy();
    this._reticle.destroy();
    this._gauge.destroy();
  }
}

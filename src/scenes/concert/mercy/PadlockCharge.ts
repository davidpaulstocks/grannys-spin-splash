/**
 * The waiting padlock's charge made visible (Poki mobile playtest, 2026-12-19: players could not
 * tell the third padlock was about to break): one pip per seated musician on an arc above the
 * padlock, each brighter the faster that musician spins and gold at full speed, and a small "+1"
 * spark that flies from an instrument into the arc every time a hit lands on it. Pictures are baked
 * and pooled; nothing is drawn live.
 */

import Phaser from 'phaser';

import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { concertLeaderSpotFor } from '../concertLeaderSpot';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { padlockPoint, padlockWaiting } from '../padlockRules';
import {
  PIP_ARC_RADIUS_PX,
  PIP_ARC_SPAN_RAD,
  PIP_DEPTH,
  PIP_DIM_ALPHA,
  PIP_MAX,
  PIP_RADIUS_PX,
  SPARK_EVERY_MS,
  SPARK_FLY_MS,
  SPARK_POOL,
} from './mercy.data';
import { isHitRise, pipCount, pipOffset } from './mercyRules';

const KEY = 'concert-padlock-pip';
const GOLD_SCALE = 1.35;

export class PadlockCharge {
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _sparks: Phaser.GameObjects.Text[] = [];
  private _last: number[] = [];
  private _nextSparkAt = 0;
  private _shown = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
  ) {
    const scene = _kit.scene;
    bakeGraphics(scene, KEY, PIP_RADIUS_PX + 3, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, PIP_RADIUS_PX);
      g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 0, PIP_RADIUS_PX);
    });
    for (let i = 0; i < PIP_MAX; i++) {
      this._pips.push(addBaked(scene, KEY).setDepth(PIP_DEPTH).setVisible(false));
    }
    for (let i = 0; i < SPARK_POOL; i++) {
      this._sparks.push(
        scene.add
          .text(0, 0, '+1', textStyle('bodyL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
          .setOrigin(0.5)
          .setDepth(PIP_DEPTH + 1)
          .setVisible(false),
      );
    }
  }

  /** One frame: lays the pips out above the waiting padlock, lights them and flies a spark for each new hit. */
  update(_deltaMs: number): void {
    const { _kit: kit, _run: run } = this;
    const band = kit.wall.spinners;
    const on =
      kit.leader?.caged === true &&
      !run.leaving &&
      padlockWaiting(run.totalSeats, band.length, run.padlocks, run.placeId);
    const speeds = band.map((s) => s.playingSpeed / MAX_SPINNER_SPEED);
    if (!on) {
      this._hide();
      this._last = speeds;
      return;
    }
    const at = padlockPoint(concertLeaderSpotFor(run.placeId), run.padlocks);
    const n = pipCount(band.length);
    this._pips.forEach((pip, i) => {
      if (i >= n) {
        pip.setVisible(false);
        return;
      }
      const o = pipOffset(i, n, PIP_ARC_RADIUS_PX, PIP_ARC_SPAN_RAD);
      const full = band[i]?.playingState === SpinnerState.FULL;
      pip
        .setPosition(at.x + o.x, at.y + o.y)
        .setAlpha(full ? 1 : PIP_DIM_ALPHA + (1 - PIP_DIM_ALPHA) * Math.min(1, speeds[i] ?? 0))
        .setScale(full ? GOLD_SCALE : 1)
        .setVisible(true);
    });
    this._shown = true;
    const now = kit.scene.time.now;
    band.forEach((s, i) => {
      if (now < this._nextSparkAt || !isHitRise(this._last[i] ?? 0, speeds[i] ?? 0)) return;
      this._nextSparkAt = now + SPARK_EVERY_MS;
      this._fly(s.x, s.y, at.x, at.y - PIP_ARC_RADIUS_PX);
    });
    this._last = speeds;
  }

  /** A "+1" flies from (x, y) into the arc. */
  private _fly(x: number, y: number, toX: number, toY: number): void {
    const spark = this._sparks.find((s) => !s.visible);
    if (!spark) return;
    spark.setPosition(x, y).setAlpha(1).setScale(1).setVisible(true);
    this._kit.scene.tweens.add({
      targets: spark,
      x: toX,
      y: toY,
      scale: 0.5,
      alpha: 0.2,
      duration: SPARK_FLY_MS,
      ease: 'Quad.easeIn',
      onComplete: () => spark.setVisible(false),
    });
  }

  private _hide(): void {
    if (!this._shown) return;
    this._shown = false;
    for (const pip of this._pips) pip.setVisible(false);
  }

  destroy(): void {
    for (const s of this._sparks) {
      this._kit.scene.tweens.killTweensOf(s);
      s.destroy();
    }
    for (const p of this._pips) p.destroy();
    this._pips.length = 0;
    this._sparks.length = 0;
  }
}

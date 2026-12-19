/**
 * "Keep them all playing", with no words (Poki mobile playtest, 2026-12-19: six of ten phones never
 * broke the Garden's third padlock). While a padlock waits for the band: a big golden padlock stands
 * on the cage with a ring that fills as instruments play; every instrument that is playing wears a
 * gold halo; every quiet one wears a pulsing mint outline; and each time another instrument reaches
 * full speed a charge ding sounds, climbing the chord. All pictures are baked and pooled.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import { addBaked, bakeGraphics, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { concertLeaderSpotFor } from '../concertLeaderSpot';
import { padlockPoint, padlockWaiting } from '../padlockRules';
import { CHARGE_LOCK_DEPTH, CHARGE_RING, DING_MAX_LEVEL, HALO } from './mercy.data';
import { chargeShare, newlyFull, ringStep } from './mercyRules';

const LOCK_KEY = 'concert-charge-lock';
const BASE_KEY = 'concert-charge-base';
const HALO_KEY = 'concert-play-halo';
const QUIET_KEY = 'concert-quiet-outline';
const HALO_RADIUS = 64;
const LOCK_PX = { w: 46, h: 36, shackle: 15 } as const;
const TWO_PI = Math.PI * 2;
const TOP = -Math.PI / 2;
const BAKE_PAD = 4;

/** The ring's baked arc for `step` of `CHARGE_RING.steps`. */
function stepKey(step: number): string {
  return `concert-charge-ring|${step}`;
}

export class PadlockFeedback {
  private readonly _lock: Phaser.GameObjects.Image;
  private readonly _base: Phaser.GameObjects.Image;
  private _ring: Phaser.GameObjects.Image | null = null;
  private _step = -1;
  private readonly _gold: Phaser.GameObjects.Image[] = [];
  private readonly _quiet: Phaser.GameObjects.Image[] = [];
  private _fullBefore = 0;
  private _shown = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
  ) {
    const scene = _kit.scene;
    const { radius, stroke, depth } = CHARGE_RING;
    bakeGraphics(scene, LOCK_KEY, LOCK_PX.w, (g) => {
      g.lineStyle(7, COLOUR.ink, 1).strokeCircle(0, -LOCK_PX.h / 2 + 2, LOCK_PX.shackle + 3);
      g.lineStyle(5, COLOUR.sunnyGold, 1).strokeCircle(0, -LOCK_PX.h / 2 + 2, LOCK_PX.shackle);
      g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(-LOCK_PX.w / 2, -4, LOCK_PX.w, LOCK_PX.h, 9);
      g.lineStyle(4, COLOUR.ink, 1).strokeRoundedRect(-LOCK_PX.w / 2, -4, LOCK_PX.w, LOCK_PX.h, 9);
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 8, 5).fillRect(-2.5, 8, 5, 12);
    });
    bakeGraphics(scene, BASE_KEY, radius + stroke + BAKE_PAD, (g) => {
      g.lineStyle(stroke, COLOUR.ink, 0.45).strokeCircle(0, 0, radius);
    });
    bakeGraphics(scene, HALO_KEY, HALO_RADIUS + HALO.stroke * 2, (g) => {
      g.lineStyle(HALO.stroke * 2.2, COLOUR.sunnyGold, 0.3).strokeCircle(0, 0, HALO_RADIUS);
      g.lineStyle(HALO.stroke, COLOUR.sunnyGold, 1).strokeCircle(0, 0, HALO_RADIUS);
    });
    bakeGraphics(scene, QUIET_KEY, HALO_RADIUS + HALO.stroke, (g) => {
      g.lineStyle(HALO.stroke, COLOUR.mintGreen, 1).strokeCircle(0, 0, HALO_RADIUS);
      g.lineStyle(2, COLOUR.ink, 0.8).strokeCircle(0, 0, HALO_RADIUS + HALO.stroke / 2 + 1);
    });
    this._base = addBaked(scene, BASE_KEY)
      .setDepth(depth - 1)
      .setVisible(false);
    this._lock = addBaked(scene, LOCK_KEY).setDepth(CHARGE_LOCK_DEPTH).setVisible(false);
  }

  /** One frame: shows or hides everything, sizes the fill and sounds the ding. */
  update(now: number, needed: number): void {
    const { _kit: kit, _run: run } = this;
    const band = kit.wall.spinners;
    const on =
      kit.leader?.caged === true &&
      !run.leaving &&
      padlockWaiting(run.totalSeats, band.length, run.padlocks, run.placeId);
    const full = band.filter((s) => s.playingState === SpinnerState.FULL).length;
    if (!on) {
      this._hide();
      this._fullBefore = full;
      return;
    }
    this._shown = true;
    const pulse = 0.5 + 0.5 * Math.sin((now / HALO.pulseMs) * TWO_PI);
    this._drawLock(
      chargeShare(
        band.map((s) => s.playingSpeed / MAX_SPINNER_SPEED),
        needed,
      ),
      pulse,
    );
    this._drawBand(band, pulse);
    const rose = newlyFull(this._fullBefore, full);
    if (rose > 0 && run.started) audioOrchestra.accent('combo', Math.min(DING_MAX_LEVEL, full));
    this._fullBefore = full;
  }

  private _drawLock(share: number, pulse: number): void {
    const run = this._run;
    const at = padlockPoint(concertLeaderSpotFor(run.placeId), run.padlocks);
    this._lock
      .setPosition(at.x, at.y)
      .setVisible(true)
      .setScale(BAKED_SCALE * (1 + 0.06 * pulse));
    this._base.setPosition(at.x, at.y).setVisible(true);
    const step = ringStep(share, CHARGE_RING.steps);
    if (step !== this._step) {
      this._step = step;
      this._ring?.destroy();
      this._ring = null;
      if (step > 0) {
        const { radius, stroke, steps, depth } = CHARGE_RING;
        const key = stepKey(step);
        bakeGraphics(this._kit.scene, key, radius + stroke + BAKE_PAD, (g) => {
          g.lineStyle(stroke, step >= steps ? COLOUR.mintGreen : COLOUR.sunnyGold, 1);
          g.beginPath();
          g.arc(0, 0, radius, TOP, TOP + (TWO_PI * step) / steps);
          g.strokePath();
        });
        this._ring = addBaked(this._kit.scene, key).setDepth(depth);
      }
    }
    this._ring?.setPosition(at.x, at.y).setVisible(true);
  }

  private _drawBand(
    band: readonly import('../../../entities/spinner/Spinner').Spinner[],
    pulse: number,
  ): void {
    band.forEach((s, i) => {
      const gold = this._at(this._gold, i, HALO_KEY);
      const quiet = this._at(this._quiet, i, QUIET_KEY);
      const playing =
        s.playingState === SpinnerState.MEDIUM || s.playingState === SpinnerState.FULL;
      const scale = (BAKED_SCALE * (s.def.r * s.scaleX + HALO.pad)) / HALO_RADIUS;
      gold.setVisible(playing).setPosition(s.x, s.y).setScale(scale);
      gold.setAlpha(s.playingState === SpinnerState.FULL ? HALO.fullAlpha : HALO.goldAlpha * 0.75);
      quiet
        .setVisible(!playing)
        .setPosition(s.x, s.y)
        .setScale(scale * (1 + 0.1 * pulse));
      quiet.setAlpha(HALO.quietAlpha * (0.45 + 0.55 * pulse));
    });
    for (let i = band.length; i < this._gold.length; i++) {
      this._gold[i]?.setVisible(false);
      this._quiet[i]?.setVisible(false);
    }
  }

  private _at(pool: Phaser.GameObjects.Image[], i: number, key: string): Phaser.GameObjects.Image {
    const found = pool[i];
    if (found) return found;
    const made = addBaked(this._kit.scene, key).setDepth(HALO.depth).setVisible(false);
    pool[i] = made;
    return made;
  }

  private _hide(): void {
    if (!this._shown) return;
    this._shown = false;
    this._lock.setVisible(false);
    this._base.setVisible(false);
    this._ring?.setVisible(false);
    for (const g of this._gold) g.setVisible(false);
    for (const q of this._quiet) q.setVisible(false);
  }

  destroy(): void {
    for (const o of [this._lock, this._base, this._ring, ...this._gold, ...this._quiet])
      o?.destroy();
    this._gold.length = 0;
    this._quiet.length = 0;
    this._ring = null;
  }
}

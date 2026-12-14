/**
 * Tap to blast (2026-12-07). The water fires by itself, so until now the player's only action was
 * steering, and a click or a tap did nothing at all. Poki's playtests showed players pressing
 * start and then watching, and Poki's own guide says it plainly: "games where the player can
 * constantly perform an action outperform games with waiting and downtime."
 *
 * So every press is a blast. On or beside an instrument it lands a big hit (two take a stopped
 * instrument to full speed), with a splash, a ring, gold sparks, a kick of the camera and the
 * instrument's own note; anywhere else it still splashes where it was aimed, so a press always
 * does something. The stream goes on as before: a player can steer, tap, or do both.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import { AIM_BODY_EDGE, AIM_REACH_GAIN, AIM_REACH_PIVOT, AIM_RETICLE_DEPTH } from '../../config';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { impactPoolFor } from '../../entities/waterParticle/impactPool';
import { spawnImpact } from '../../entities/waterParticle/projectiles/impacts';
import { spawnSparks } from '../../entities/waterParticle/splashVFX';
import type { InputManager } from '../../systems/InputManager';
import { COLOUR } from '../../utils/colour';
import { clamp } from '../../utils/math';
import { resolveFreeAim } from '../../utils/softAim';
import { EASE } from '../../utils/tween';
import { view } from '../../utils/view';
import { aimPivot } from './gigLayout';

/** Speed one blast adds: full speed is 100, so two blasts fill a stopped instrument. */
export const BLAST_POWER = 55;
/** Blasts cannot come faster than this, however fast the presses do, ms. */
export const BLAST_COOLDOWN_MS = 110;
/** A press this near an instrument counts as on it: the larger of radius x this and radius + this many px. */
const BLAST_REACH_SCALE = 1.5;
const BLAST_REACH_EXTRA = 30;
/** The ring a blast throws: start radius, how far it grows (x), stroke and life (ms); smaller on a miss. */
const RING = { radius: 26, growth: 3.2, stroke: 7, ms: 380 } as const;
const MISS_RING = { radius: 14, growth: 2.4, stroke: 4, ms: 260 } as const;
/** The camera's kick on a blast that lands: how long (ms) and how hard. */
const KICK = { ms: 50, intensity: 0.0015 } as const;

export interface TapBlastDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly spinners: () => readonly Spinner[];
  /** The spinner's seat in the band (its musician), or -1 for one with no seat. */
  readonly seatOf: (spinner: Spinner) => number;
  readonly gun: () => GunDef;
  /** True while a gig is being played (after GO, before the whistle). */
  readonly live: () => boolean;
  /** A blast has landed on this instrument, at scene time `time`. */
  readonly onHit?: (spinner: Spinner, time: number) => void;
  /** A press at this point: true when something other than an instrument took it (the Show's Dry-lings), which ends the blast. */
  readonly takeTap?: (point: { readonly x: number; readonly y: number }) => boolean;
  /** How much of the usual blast this instrument takes (the Show's gestures). Absent: all of it. */
  readonly blastScale?: (spinner: Spinner, time: number) => number;
}

export class TapBlast {
  private _nextAt = 0;

  constructor(private readonly _d: TapBlastDeps) {}

  /** A press has landed: blast whatever is under the aim. */
  blast(): void {
    const d = this._d;
    const now = d.scene.time.now;
    if (!d.live() || now < this._nextAt) return;
    this._nextAt = now + BLAST_COOLDOWN_MS;

    // The same point the water aims at: a mouse is pushed outward by the reach boost.
    const raw = d.input.getPointer();
    const pivot = aimPivot(AIM_REACH_PIVOT);
    const point = d.input.isTouchAim()
      ? raw
      : {
          x: clamp(pivot.x + (raw.x - pivot.x) * AIM_REACH_GAIN, view.left, view.right),
          y: clamp(pivot.y + (raw.y - pivot.y) * AIM_REACH_GAIN, view.top, view.bottom),
        };
    if (d.takeTap?.(point)) {
      waterSound.setBlaster(d.gun().projectile);
      waterSound.blast(((point.x - view.left) / (view.right - view.left)) * 2 - 1);
      this._ring(point.x, point.y, COLOUR.sunnyGold, RING);
      return;
    }
    const spinners = d.spinners();
    const bodies = spinners.map((s) => ({ id: s.id, x: s.x, y: s.y, r: s.def.r * s.scaleX }));
    const hit = resolveFreeAim(point, bodies, BLAST_REACH_SCALE, BLAST_REACH_EXTRA, AIM_BODY_EDGE);
    const spinner = hit.target ? spinners.find((s) => s.id === hit.target?.id) : undefined;
    const gun = d.gun();
    waterSound.setBlaster(gun.projectile);
    waterSound.blast(((point.x - view.left) / (view.right - view.left)) * 2 - 1);
    if (!spinner) {
      spawnImpact(d.scene, point.x, point.y, gun);
      this._ring(point.x, point.y, gun.particleColour, MISS_RING);
      return;
    }
    this.landOn(spinner, gun, now);
  }

  /** A blast lands on `spinner` at scene time `now`: the hit, the splash, the sparks, the note. Also the dev tools' way to blast a given instrument. */
  landOn(
    spinner: Spinner,
    gun: GunDef = this._d.gun(),
    now: number = this._d.scene.time.now,
  ): void {
    const d = this._d;
    spinner.hit(BLAST_POWER * (d.blastScale?.(spinner, now) ?? 1));
    spinner.pulse(1);
    spawnImpact(d.scene, spinner.x, spinner.y, gun);
    spawnSparks(d.scene, spinner.x, spinner.y, COLOUR.sunnyGold);
    this._ring(spinner.x, spinner.y, COLOUR.sunnyGold, RING);
    d.scene.cameras.main.shake(KICK.ms, KICK.intensity);
    d.onHit?.(spinner, now);
    const seat = d.seatOf(spinner);
    if (seat >= 0) audioOrchestra.onSpinnerHit(seat);
  }

  private _ring(x: number, y: number, colour: number, ring: typeof RING | typeof MISS_RING): void {
    impactPoolFor(this._d.scene).play({
      kind: 'hit',
      shape: 'ring',
      size: ring.radius,
      thickness: ring.stroke,
      x,
      y,
      colour,
      strokeColour: colour,
      alpha: 0.95,
      depth: AIM_RETICLE_DEPTH - 1,
      to: { scale: ring.growth },
      duration: ring.ms,
      ease: EASE.standardOut,
    });
  }
}

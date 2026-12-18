/**
 * Aim, fire and the water jet — everything between the pointer and the
 * cannon. Resolves the crosshair against the wall, aims the gun, and drives
 * the cannon, its pump cycle and the hiss of the jet each frame.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import {
  AIM_BONUS_PAD,
  AIM_BONUS_REACH,
  AIM_BONUS_RING_STROKE,
  AIM_BELOW_BAND_PX,
  AIM_BODY_EDGE,
  AIM_MOUSE_MAGNET,
  AIM_BOX_GROW,
  AIM_CAPTURE_EXTRA,
  AIM_CAPTURE_SCALE,
  AIM_MAGNET_MARGIN,
  AIM_PICKUP_MARGIN,
  AIM_TOUCH_CAPTURE_EXTRA as TOUCH_EXTRA,
  AIM_TOUCH_CAPTURE_SCALE as TOUCH_SCALE,
  AIM_PICKUP_RADIUS,
  AIM_REACH_GAIN,
  AIM_REACH_PIVOT,
  AIM_RING_PADDING,
  AIM_RING_POP_FROM,
  AIM_RING_POP_MS,
  AIM_RING_STROKE,
  GRANNY_Y_FROM_BOTTOM,
} from '../../config';
import type { Granny } from '../../entities/granny/Granny';
import type { Gun } from '../../entities/gun/Gun';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { PumpEvent, WaterCannon } from '../../entities/waterParticle/WaterCannon';
import type { WaterJet } from '../../entities/waterParticle/WaterJet';
import type { InputManager } from '../../systems/InputManager';
import { spawnFloatingText } from '../../ui/FloatingText';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import type { AimResult } from '../../types/input';
import { clamp, distance, resolveMagneticAim } from '../../utils/math';
import { pickAimLock } from '../../utils/shotLock';
import {
  aimBox,
  denseReach,
  clampToBox,
  keepOffGround,
  resolveFreeAim,
  resolveSoftAim,
} from '../../utils/softAim';
import { FreeAimMarker } from './FreeAimMarker';
import type { PowerUpEffects } from './PowerUpEffects';
import { aimPivot } from './gigLayout';
import { view } from '../../utils/view';
import { FINGER_LINGER_MS, fingerGated } from '../show/pressure/pressureRules';

/** What the firing line reads from the rest of the scene. */
export interface FireControlDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly granny: Granny;
  readonly gunSprite: Gun;
  readonly cannon: WaterCannon;
  readonly jet: WaterJet;
  readonly gun: GunDef;
  /** Power-up windows (the Soaker's wider fire). Absent where there are no pickups (the Show). */
  readonly powerups?: PowerUpEffects;
  /** The fixed grid plus a live Golden Spinner, if any — for aim/fire only. */
  readonly activeSpinners: () => readonly Spinner[];
  /**
   * The live Golden Spinner, if one is out. It takes the aim the way a visitor
   * does (before any instrument, with a gold ring), and shots locked onto it
   * are tested against it alone, so they fly over the instruments in the way.
   */
  readonly bonusSpinner?: () => Spinner | null;
  /**
   * Live power-up pickups, so aim can go to one the pointer is on instead of
   * the magnet pulling to the nearest spinner — power-ups and visitors alike
   * (a visitor brings its own `aimRadius`). Optional: without it pickups are
   * only collected by shots passing through them.
   */
  readonly pickupPoints?: () => readonly {
    readonly x: number;
    readonly y: number;
    readonly aimRadius?: number;
  }[];
  /**
   * Visitors the player can aim at (a blocker, a treat, balloons). Aim on one
   * locks the shots onto it: they fly over the instruments in the way.
   */
  readonly visitorPoints?: () => readonly {
    readonly x: number;
    readonly y: number;
    readonly aimRadius: number;
    readonly reach?: number;
  }[];
}

/** A stick-steered aim leans this far toward the instrument it is near, and the crosshair is drawn this far along it. */
const STICK_MAGNET = 0.75;
const STICK_SNAP_DRAW = 0.7;

/** A tap on FIRE keeps the water going this long, so a tap is a squirt. */
const FIRE_TAP_MS = 320;

export class FireControl {
  /** True while the FIRE button or Space is held (set each frame by the show). */
  fireHeld = false;
  /** When true the water flows only while FIRE, the mouse button or Space is held, or just after a tap (the show sets it). */
  holdToFire = false;
  /** True in the first places (no stick, no FIRE): a finger's water flows while it is down and for a moment after. */
  noStick = false;
  private _fireUntil = 0;
  private _fingerUntil = 0;
  /** One ring, moved between targets. */
  private readonly _ring: Phaser.GameObjects.Arc;
  /** Reticle and landing splash where free-aimed water ends; hidden while snapped or on a visitor. */
  private readonly _marker: FreeAimMarker;
  /** True for the frame the aim is on bare wall: not snapped to an instrument and not on a visitor. */
  private _free = false;
  private _targetId: number | null = null;
  /** True for the frame the aim sits on a visitor. */
  private _visitorLock = false;
  private _cursorHidden: boolean | null = null;
  /** Where the player's hand is: the pointer after the reach boost. The crosshair is drawn here and the water goes here. */
  hand = { x: 0, y: 0 };
  /** How much of the aim-capture help applies, 1 down to about a half (the Show shrinks it by place). */
  assist = 1;
  /** A circle the free water may not land inside (the barrel view's rig: water never comes back along the barrel). */
  aimFloor: (() => { x: number; y: number; r: number }) | null = null;

  constructor(private _d: FireControlDeps) {
    this._ring = _d.scene.add
      .circle(0, 0, 1, COLOUR.mintGreen, 0)
      .setStrokeStyle(AIM_RING_STROKE, COLOUR.mintGreen)
      .setVisible(false);
    this._marker = new FreeAimMarker(_d.scene);
  }

  /** Puts a different gun in her hands (a different blaster mid-gig): the sprite, the cannon behind it and the gun's numbers. */
  swapGun(next: Pick<FireControlDeps, 'gunSprite' | 'cannon' | 'gun'>): void {
    this._d = { ...this._d, ...next };
  }

  /** Gives the OS cursor back — call on pause and when the scene shuts down. */
  showCursor(): void {
    this._marker.hide();
    this._d.scene.input.setDefaultCursor('');
    this._cursorHidden = null;
  }

  /**
   * One frame of aiming and firing. `started` gates the water on a real first
   * input; `introPlaying` freezes her mid-turn.
   */
  update(time: number, started: boolean, introPlaying: boolean): void {
    const d = this._d;
    const input = d.input;
    const aim = this._updateAim();
    const grip = d.granny.getGunGripOrigin();
    d.gunSprite.updateAim(grip.x, grip.y, aim.x, aim.y);
    // The player only steers: the water is always on from GO of the count-in
    // (CountIn.ts), wherever it is aimed, and there is no off switch (Space
    // used to toggle it and children pressed it by accident, 2026-11-27).
    // In the show the water flows only while the trigger is held or just tapped (owner, 2026-12-14:
    // "if you have a fire button, then it should only happen when you press it").
    if (this.fireHeld) this._fireUntil = time + FIRE_TAP_MS;
    const down = this._d.scene.input.manager.pointers.some((p) => p.isDown);
    if (down) this._fingerUntil = time + FINGER_LINGER_MS;
    const gated =
      (this.holdToFire && !this.fireHeld && time > this._fireUntil) ||
      fingerGated(this.noStick, input.isTouchAim(), down, time, this._fingerUntil);
    const firing = !introPlaying && started && !gated;
    d.granny.setFiring(firing);
    d.cannon.update(time, {
      firing,
      origin: d.gunSprite.getNozzleWorldPosition(),
      aimX: aim.x,
      aimY: aim.y,
      target: aim.target
        ? (d.activeSpinners().find((sp) => sp.id === aim.target?.id) ?? null)
        : null,
      soakerActive: d.powerups?.soakerActive(time) ?? false,
      visitorLock: this._visitorLock,
    });
    // The hiss of the jet, in the voice of the blaster in her hands: on only while water is actually leaving the gun.
    waterSound.setBlaster(d.gun.projectile);
    waterSound.setFiring(firing && !d.cannon.isPumping && d.cannon.tank > 0);
    this._onPumpEvent(d.cannon.updatePump(time));
    const flowing = firing && !d.cannon.isPumping && d.cannon.tank > 0;
    d.jet.update(time, d.gunSprite.getNozzleWorldPosition(), flowing, d.gun);
    const mouse = input.hasAimed() ? this.hand : null;
    this._marker.update(time, aim, this._free && input.hasAimed(), flowing, d.gun, mouse);
  }

  /**
   * Resolves the aim point. Free aim with a soft snap (2026-11-27). Owner:
   * "you kind of aim and they seem to just get stuck on one predetermined
   * point of each of the spinners rather than giving you free aim, which
   * makes it harder to hit the treats or hit the barriers". The water goes
   * where the pointer is (a mouse pushed outward by the reach boost), and
   * only inside an instrument's capture radius does it snap to its centre
   * with the ring. A visitor or pickup under the pointer takes it first.
   * Before the pointer has moved it starts on the instrument nearest the
   * wall's bottom-centre. Also moves the ring; the free point is marked by FreeAimMarker.
   */
  private _updateAim(): AimResult {
    const d = this._d;
    const touch = d.input.isTouchAim();
    // A stick-steered crosshair is seen, so it aims like a mouse: free, with only a light pull.
    const fingerHelp = touch && !d.input.touchSteers;
    const aimed = d.input.hasAimed();
    const pivot = aimPivot(AIM_REACH_PIVOT);
    const raw = aimed ? d.input.getPointer() : pivot;
    // The reach boost, kept inside whatever the screen shows (upright, that runs above y 0).
    const point = touch
      ? raw
      : {
          x: clamp(pivot.x + (raw.x - pivot.x) * AIM_REACH_GAIN, view.left, view.right),
          y: clamp(pivot.y + (raw.y - pivot.y) * AIM_REACH_GAIN, view.top, view.bottom),
        };
    this._setCursorHidden(!touch);
    this.hand = point;

    const golden = d.bonusSpinner?.() ?? null;
    const spinners = d.activeSpinners().filter((s) => s !== golden);
    const bodies = spinners.map((s) => ({ x: s.x, y: s.y, r: s.def.r * s.scaleX }));
    const lock = pickAimLock(
      point,
      d.visitorPoints?.() ?? [],
      golden ? { x: golden.x, y: golden.y, r: golden.def.r, spinner: golden } : null,
      bodies,
      { margin: AIM_PICKUP_MARGIN, bonusPad: AIM_BONUS_PAD, bonusReach: AIM_BONUS_REACH },
    );
    this._visitorLock = lock?.kind === 'visitor';
    if (lock?.kind === 'bonus') {
      // The Golden Spinner: dead-centre, locked onto it alone, ringed in gold.
      const g = lock.bonus.spinner;
      this._showRing(g);
      this._free = false;
      return { x: g.x, y: g.y, target: { id: g.id, x: g.x, y: g.y }, snapped: true };
    }
    if (lock) {
      // Dead-centre on the visitor, whatever the instruments in between.
      this._showRing(null);
      this._free = false;
      return { x: lock.visitor.x, y: lock.visitor.y, target: null, snapped: false };
    }
    const onPickup = (d.pickupPoints?.() ?? []).some(
      (p) =>
        distance(point.x, point.y, p.x, p.y) <
        (p.aimRadius ?? AIM_PICKUP_RADIUS) + AIM_PICKUP_MARGIN,
    );
    let aim: AimResult;
    if (onPickup) {
      aim = { x: point.x, y: point.y, target: null, snapped: false };
    } else if (!aimed) {
      const targets = spinners.map((s) => ({ id: s.id, x: s.x, y: s.y }));
      aim = resolveMagneticAim(point, targets, this._targetId, AIM_MAGNET_MARGIN);
    } else {
      const targets = spinners.map((s) => ({
        id: s.id,
        x: s.x,
        y: s.y,
        r: s.def.r * s.scaleX,
      }));
      // A mouse aims freely (its crosshair shows where), only never at the ground under the band.
      // A finger hides what it points at (Poki's first phone players sprayed past the instruments),
      // so it keeps the help: held inside the band and snapped to an instrument it is near.
      const box = aimBox(targets, AIM_BOX_GROW);
      const dense = denseReach(targets);
      // A thumb stick is kept inside the band (just outside the outer instruments), so it cannot
      // overshoot into the corners.
      const kept =
        fingerHelp || d.input.touchSteers
          ? clampToBox(point, box)
          : keepOffGround(point, box, AIM_BELOW_BAND_PX);
      this.hand = kept;
      aim = fingerHelp
        ? resolveSoftAim(
            kept,
            targets,
            this._targetId,
            1 + (TOUCH_SCALE - 1) * this.assist,
            TOUCH_EXTRA * this.assist,
            AIM_MAGNET_MARGIN,
          )
        : resolveFreeAim(
            kept,
            targets,
            1 + ((touch ? TOUCH_SCALE : AIM_CAPTURE_SCALE) - 1) * this.assist,
            Math.max((touch ? TOUCH_EXTRA : AIM_CAPTURE_EXTRA) * this.assist, dense),
            AIM_BODY_EDGE,
            (touch ? STICK_MAGNET : AIM_MOUSE_MAGNET) * this.assist,
          );
      // A stick-steered crosshair is drawn partway toward the instrument it is near: a visible snap.
      if (touch && aim.snapped) {
        this.hand = {
          x: kept.x + (aim.x - kept.x) * STICK_SNAP_DRAW,
          y: kept.y + (aim.y - kept.y) * STICK_SNAP_DRAW,
        };
      }
    }
    this._showRing(aim.target ? (spinners.find((s) => s.id === aim.target?.id) ?? null) : null);
    this._free = !aim.snapped;
    const floor = this.aimFloor?.();
    if (floor && !aim.snapped && !aim.target) {
      const dx = aim.x - floor.x;
      const dy = aim.y - floor.y;
      const dist = Math.hypot(dx, dy);
      if (dist < floor.r) {
        const k = dist > 1 ? floor.r / dist : 0;
        return {
          ...aim,
          x: floor.x + (dist > 1 ? dx * k : 0),
          y: floor.y + (dist > 1 ? dy * k : -floor.r),
        };
      }
    }
    return aim;
  }

  /** Keeps the ring on the targeted spinner, popping it in when the target changes. */
  private _showRing(spinner: Spinner | null): void {
    const ring = this._ring;
    if (!spinner) {
      this._targetId = null;
      ring.setVisible(false);
      return;
    }
    if (spinner.id !== this._targetId) {
      this._targetId = spinner.id;
      this._d.scene.tweens.killTweensOf(ring);
      ring.setScale(AIM_RING_POP_FROM);
      this._d.scene.tweens.add({
        targets: ring,
        scale: 1,
        duration: AIM_RING_POP_MS,
        ease: 'Quad.easeOut',
      });
    }
    const bonus = spinner.def.isGolden === true;
    ring
      .setStrokeStyle(
        bonus ? AIM_BONUS_RING_STROKE : AIM_RING_STROKE,
        bonus ? COLOUR.sunnyGold : COLOUR.mintGreen,
      )
      .setVisible(true)
      .setPosition(spinner.x, spinner.y)
      .setRadius(spinner.def.r * spinner.scaleX + AIM_RING_PADDING);
  }

  /** Hides the OS cursor while a mouse is steering (the reticle replaces it); only touches the DOM on a change. */
  private _setCursorHidden(hidden: boolean): void {
    if (hidden === this._cursorHidden) return;
    this._cursorHidden = hidden;
    this._d.scene.input.setDefaultCursor(hidden ? 'none' : '');
  }

  /** The REFILLED! flourish, off the cannon's own pump cycle. */
  private _onPumpEvent(event: PumpEvent): void {
    if (event === 'completed') {
      spawnFloatingText(
        this._d.scene,
        this._d.granny.x,
        this._d.granny.y - GRANNY_Y_FROM_BOTTOM,
        'REFILLED!',
        COLOUR_HEX.waterBlue,
      );
    }
  }
}

/**
 * The cold open (`arm=open:on`, strategy F1): frame one is the thumbnail already moving, Sir Blowdry
 * mid-air with the caged frog and Granny's arc of water in flight. The first press (or a hover, or the
 * game's own shot) hits him, he drops three bunnies and his crown and flees; the first prize lends
 * the best blaster for a few seconds. It replaces the caging opening of `ArcStage` for round one.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import { BAKED_SCALE } from '../../../utils/bake';
import type { Bounds } from '../behaviours';
import type { ArcStage } from '../ArcStage';
import type { CarnivalAudio } from '../CarnivalAudio';
import { ART } from '../carnivalArt';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import type { DramaRig } from '../rig/DramaRig';
import type { TargetField } from '../TargetField';
import type { BarrelRig } from '../../show/rig/BarrelRig';
import { SPRITE_KEYS } from '../../../assets/keys';
import { cornerCageSpot } from './coldOpenHome';
import { placeIndexOf } from '../rails/railIcons';
import { BlowdryActor } from './BlowdryActor';
import { AFTER_HIT, ARC_SHOT, COLD_OPEN, PRIZE, RING, SUNSET } from './coldOpen.data';
import {
  arcClockMs,
  beatOf,
  blowdryPose,
  firstArcHead,
  holdsWaves,
  newOpen,
  pointerOnHim,
  secondArcHead,
  stepOpen,
  type OpenState,
} from './coldOpenRules';
import { LentBlaster } from './LentBlaster';
import { Trophy } from './Trophy';
import { WaterArc } from './WaterArc';
import { simpleOn } from '../verb/verbArms';

export interface ColdOpenHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly fx: CarnivalFx;
  readonly audio: CarnivalAudio;
  readonly placeId: string;
  readonly gunId: string;
  readonly bounds: Bounds;
  field(): TargetField;
  arc(): ArcStage | null;
  drama(): DramaRig | null;
  rig(): BarrelRig | null;
  setRig(r: BarrelRig | null): void;
  aim(): { x: number; y: number; moved: boolean; touch: boolean };
}

const D = { arc: 31, ring: 29, shot: 31, sunset: 2 } as const;

export class ColdOpen {
  private readonly _s: OpenState;
  private readonly _actor: BlowdryActor;
  private readonly _first: WaterArc;
  private readonly _second: WaterArc;
  private readonly _shot: WaterArc;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _sunset: Phaser.GameObjects.Image;
  private readonly _trophy: Trophy;
  private readonly _lend: LentBlaster;
  private _pressed = false;
  private _gone = false;
  private _gifted = false;
  private _wiredKeys: (() => void) | null = null;

  constructor(private readonly _h: ColdOpenHost) {
    const scene = _h.scene;
    const home = cornerCageSpot(_h.bounds);
    this._s = newOpen(placeIndexOf(_h.placeId) > 0);
    this._actor = new BlowdryActor(scene, _h.placeId, _h.bounds.bottom - _h.bounds.top, home);
    this._first = new WaterArc(scene, D.arc);
    this._second = new WaterArc(scene, D.arc);
    this._shot = new WaterArc(scene, D.shot);
    this._ring = scene.add
      .image(0, 0, ART.ring)
      .setDepth(D.ring)
      .setScale(BAKED_SCALE * RING.scale)
      .setTint(RING.tint)
      .setVisible(false);
    this._sunset = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(D.sunset)
      .setTintFill(SUNSET.tint)
      .setAlpha(SUNSET.alpha)
      .setDisplaySize(view.width * 1.2, view.height * 1.2);
    this._trophy = new Trophy(scene, SPRITE_KEYS.visitor('crown'), () => this._pivot());
    this._lend = new LentBlaster({
      scene,
      state: _h.state,
      gunId: _h.gunId,
      rig: () => _h.rig(),
      setRig: (r) => _h.setRig(r),
    });
    if (!simpleOn()) scene.input.on('pointerdown', this._press, this);
    const kb = scene.input.keyboard;
    kb?.on('keydown-SPACE', this._press, this);
    this._wiredKeys = () => {
      scene.input.off('pointerdown', this._press, this);
      kb?.off('keydown-SPACE', this._press, this);
    };
    _h.state.coldOpenHolds = true;
    this._layout();
  }

  /** True when the pictures were found; false means "play today's opening instead". */
  get ready(): boolean {
    return this._actor.ready;
  }

  /** No wave is thrown until he has been hit. */
  get holdsWaves(): boolean {
    return holdsWaves(this._s);
  }

  /** The round's story clock for the cage and the drain: it waits for the hit. */
  arcClockMs(): number {
    return arcClockMs(this._s);
  }

  /** Where the villain hangs while the opening waits for the first press (null once he has been hit), for the sling lesson to aim at. */
  heroPoint(): { x: number; y: number } | null {
    return this._gone || this._s.sinceImpactMs !== null
      ? null
      : { x: this._actor.box.x, y: this._actor.box.y };
  }

  /** A target was popped: the first treat pays out the lent blaster. */
  onKill(kind: string): void {
    if (kind === 'treat' && this._s.sinceImpactMs !== null) this._lend.start();
  }

  /** The blaster fired: the crown hops. Kept simple, the player's own shot leaving is what hits him (a sling's release, not its press). */
  onShot(): void {
    this._trophy.hop();
    if (simpleOn()) this._pressed = true;
  }

  private _press(): void {
    this._pressed = true;
  }

  private _pivot(): { x: number; y: number } {
    const f = this._h.rig()?.floor();
    return f ? { x: f.x, y: f.y } : { x: view.centreX, y: view.bottom };
  }

  private _muzzle(): { x: number; y: number } {
    return this._h.rig()?.muzzle() ?? { x: view.centreX, y: view.bottom - 40 };
  }

  private _hovering(): boolean {
    const a = this._h.aim();
    if (!a.moved || a.touch) return false;
    const p = this._actor.box;
    return pointerOnHim(a.x, a.y, p.x, p.y, this._actor.height * COLD_OPEN.hoverRadiusShare);
  }

  /** Frame zero: everything where the thumbnail has it. */
  private _layout(): void {
    this._actor.place(blowdryPose(this._s), 0);
    this._setArcs();
    this._first.show(firstArcHead(0));
  }

  private _setArcs(): void {
    const m = this._muzzle();
    const c = this._actor.crownWorld();
    const miss = {
      x: c.x + (c.x - m.x) * ARC_SHOT.missBehind,
      y: c.y + (c.y - m.y) * ARC_SHOT.missBehind,
    };
    this._first.setCurve(m, miss, ARC_SHOT.lift, ARC_SHOT.bowX);
    this._second.setCurve(m, c, ARC_SHOT.lift, ARC_SHOT.bowX);
  }

  update(dtMs: number): void {
    const s = this._s;
    const h = this._h;
    this._trophy.update(dtMs);
    this._lend.update(dtMs);
    if (this._gone) {
      this._giftCheck();
      return;
    }
    const ev = stepOpen(
      s,
      dtMs,
      { pressed: this._pressed, hovering: this._hovering() },
      h.state.freezeMs > 0,
    );
    this._pressed = false;
    if (ev.fired) this._fire();
    if (ev.impact) this._impact();
    if (ev.done) this._leave();
    if (this._gone) return;
    const beat = beatOf(s);
    this._actor.place(blowdryPose(s), s.storyMs);
    if (beat === 'flight' || beat === 'hold') {
      this._setArcs();
      this._first.show(firstArcHead(s.storyMs));
      if (s.autoArc) this._second.show(secondArcHead(s.realMs));
    }
    if (beat === 'shot')
      this._shot.show(
        Math.min(1.05, ((s.realMs - (s.firedAtMs ?? 0)) / COLD_OPEN.hitFlightMs) * 1.05),
      );
    this._pulseRing(beat === 'hold' || (beat === 'flight' && s.storyMs > 300));
    const k = Math.max(0, 1 - (s.sinceImpactMs ?? 0) / SUNSET.clearMs);
    this._sunset.setAlpha(SUNSET.alpha * (s.sinceImpactMs === null ? 1 : k));
    if (s.sinceImpactMs !== null)
      this._actor.carryAway(Math.min(1, s.sinceImpactMs / COLD_OPEN.cageDropAfterImpactMs));
    this._giftCheck();
  }

  private _pulseRing(on: boolean): void {
    const p = this._actor.box;
    const pulse = 1 + 0.12 * Math.sin((this._s.realMs / 1000) * RING.pulsePerS * Math.PI * 2);
    this._ring
      .setVisible(on)
      .setPosition(p.x, p.y)
      .setScale(BAKED_SCALE * RING.scale * pulse * (this._actor.height / 360))
      .setAlpha(RING.alpha);
  }

  /** The shot leaves the muzzle for him. */
  private _fire(): void {
    this._first.hide();
    this._second.hide();
    this._ring.setVisible(false);
    const m = this._muzzle();
    const p = this._actor.box;
    this._shot.setCurve(m, { x: p.x, y: p.y }, 0.12);
    this._h.rig()?.kick();
  }

  /** The hit: freeze, splash, the crown leaves, the bunnies fall out and become real, he turns and runs. */
  private _impact(): void {
    const h = this._h;
    const p = this._actor.box;
    this._shot.hide();
    h.state.freezeMs = Math.max(h.state.freezeMs, COLD_OPEN.hitstopMs);
    h.fx.splash(p.x, p.y, 20, 1.6);
    h.fx.ring(p.x, p.y, 2.4, COLOUR.sunnyGold);
    h.fx.confetti(p.x, p.y, 22);
    h.fx.kick(true);
    h.audio.accent('cheer');
    const crown = this._actor.crownWorld();
    this._actor.hideCrown();
    this._trophy.fly(crown.x, crown.y, 700);
    for (const b of this._actor.bunnyPoints())
      h.field().spawn(b.id, { speedScale: 1, hpScale: 1, at: { x: b.x, y: b.y } });
    this._actor.freeBunnies();
    h.drama()?.play(AFTER_HIT);
    h.state.coldOpenHolds = false;
  }

  /** He is off the screen: the actor goes, the rest of the session's pieces stay. */
  private _leave(): void {
    this._actor.destroy();
    this._first.destroy();
    this._second.destroy();
    this._shot.destroy();
    this._ring.destroy();
    this._sunset.destroy();
    this._gone = true;
  }

  /** If no treat has been popped by then, a prize drifts in (and the loan starts when it is popped). */
  private _giftCheck(): void {
    const s = this._s;
    if (this._gifted || this._lend.started || s.sinceImpactMs === null) return;
    if (s.sinceImpactMs < PRIZE.giftAfterImpactMs) return;
    this._gifted = true;
    const b = this._h.bounds;
    const at = { x: view.centreX, y: b.top + (b.bottom - b.top) * 0.4 };
    this._h.field().spawn(PRIZE.giftId, { speedScale: 1, hpScale: 1, at });
    this._h.fx.ring(at.x, at.y, 3, COLOUR.sunnyGold);
  }

  destroy(): void {
    this._wiredKeys?.();
    this._wiredKeys = null;
    this._h.state.coldOpenHolds = false;
    this._h.state.lendTier = 0;
    this._trophy.destroy();
    this._lend.destroy();
    if (!this._gone) this._leave();
  }
}

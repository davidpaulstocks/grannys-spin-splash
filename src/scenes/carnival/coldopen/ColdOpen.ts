/**
 * The cold open (factor `open`, on for the Carnival): the world's villain introduces himself, as a
 * WARNING of who waits at the end of the world. He drops in the way the boss fight will bring him back,
 * sneers over his name plate, threatens, flings the caged singer up into its corner and backs away by
 * himself with a look back, leaving his shadow at the edge; the first wave is already on its way as he
 * goes. He is never beaten here: a splash only makes him flinch and glare (the owner, 2026-12-22: being
 * hit and spun away "suggests the boss was defeated"). A tap or a shot hurries him; later worlds get a
 * shorter warning and a world met again a shorter one still. With no launcher to be won (`prize` off)
 * the first treat still lends the best blaster for a few seconds (`LentBlaster`). It replaces the
 * caging opening of `ArcStage` for round one. The rules are in `coldOpenRules.ts`.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ArcStage } from '../ArcStage';
import type { Bounds } from '../behaviours';
import { NamePlate } from '../bosses/NamePlate';
import { bossRowFor } from '../bosses/placeBossRules';
import { ART } from '../carnivalArt';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import type { Hittable } from '../controls/fire.types';
import { placeIndexOf } from '../rails/railIcons';
import type { DramaRig } from '../rig/DramaRig';
import { SOAK_HIT_GOLD } from '../splash.data';
import type { TargetField } from '../TargetField';
import type { BarrelRig } from '../../show/rig/BarrelRig';
import { HIT_RADIUS_SHARE, PRIZE, SUNSET } from './coldOpen.data';
import { cornerCageSpot } from './coldOpenHome';
import { plateK, shadowAlpha, shadowOut, sunsetAlpha, villainPose } from './coldOpenPose';
import {
  afterFlingRows,
  arcClockMs,
  cageFlightK,
  hitOpen,
  holdsWaves,
  newOpen,
  onStage,
  openKind,
  stepOpen,
  type OpenState,
} from './coldOpenRules';
import { LentBlaster } from './LentBlaster';
import { markOpenSeen, openSeen } from './openSeen';
import { VillainActor } from './VillainActor';
import { formatCount } from '../../../utils/formatCount';
import { makeCloseUp } from '../purpose/makeCloseUp';
import type { CloseUpRun } from '../purpose/makeCloseUp';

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
  /** Pays `gold` at (x, y) with coins to the counter; returns what the counter gained. */
  pay(gold: number, x: number, y: number): number;
}

const D = { sunset: 2, plate: 46 } as const;
/** The villain's id as something the water can reach (no target, missile or prop shares it). */
const HITTABLE_ID = -8300;
const PLATE_GAP_PX = 26;
const VILLAIN_VOICE_PX = 400;

export class ColdOpen {
  private readonly _s: OpenState;
  private readonly _actor: VillainActor;
  private readonly _plate: NamePlate;
  private readonly _sunset: Phaser.GameObjects.Image;
  private readonly _lend: LentBlaster;
  private readonly _hit: Hittable;
  private readonly _onDown: () => void;
  private _pressed = false;
  private _over = false;
  private _gifted = false;
  private _sinceLeftMs = 0;
  private readonly _closeUp: CloseUpRun | null;
  /** Put off (`first10/`): wave 1 plays first; the warning waits off stage until `go`. */
  private _deferred = false;
  private _waitHold = false;

  constructor(private readonly _h: ColdOpenHost) {
    const scene = _h.scene;
    const boss = bossRowFor(_h.placeId, _h.state.round);
    const kind = openKind(placeIndexOf(_h.placeId), openSeen(_h.placeId));
    this._closeUp = makeCloseUp(_h, kind);
    this._s = newOpen(kind, this._closeUp?.delayMs ?? 0);
    this._actor = new VillainActor(
      scene,
      _h.placeId,
      boss.defId,
      _h.bounds.bottom - _h.bounds.top,
      cornerCageSpot(_h.bounds),
    );
    this._plate = new NamePlate(scene, boss.name, D.plate);
    this._sunset = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(D.sunset)
      .setTintFill(SUNSET.tint)
      .setAlpha(SUNSET.alpha)
      .setDisplaySize(view.width * 1.2, view.height * 1.2);
    this._lend = new LentBlaster({
      scene,
      state: _h.state,
      gunId: _h.gunId,
      rig: () => _h.rig(),
      setRig: (r) => _h.setRig(r),
    });
    this._hit = {
      id: HITTABLE_ID,
      kind: 'prop',
      x: 0,
      y: 0,
      r: 0,
      ref: { hitAt: (x: number, y: number) => this._splashed(x, y) },
    };
    // A tap hurries him along (a shot does too: `onShot`).
    this._onDown = () => {
      this._pressed = true;
    };
    scene.input.on('pointerdown', this._onDown);
    if (!this._actor.ready) return;
    _h.state.coldOpenHolds = true;
    markOpenSeen(_h.placeId);
    this._paint();
  }

  /** True when his picture was found; false means "play the caging opening instead". */
  get ready(): boolean {
    return this._actor.ready;
  }

  /** No wave is thrown until he turns to go (a warning put off holds nothing). */
  get holdsWaves(): boolean {
    return this._deferred ? this._waitHold : holdsWaves(this._s);
  }

  get deferred(): boolean {
    return this._deferred;
  }

  /** Puts the warning off: nothing of his shows and the waves run until `go`. */
  defer(): void {
    this._deferred = true;
    this._h.state.coldOpenHolds = false;
    this._actor.box.setVisible(false);
    this._actor.shadow(0, 0, 0);
    this._sunset.setVisible(false);
  }

  /** While put off, the waves wait for it (wave 1 is over and he is about to come). */
  holdWaves(on: boolean): void {
    this._waitHold = on;
  }

  /** The warning begins now, hurried (he lands and goes straight to the snatch). */
  go(): void {
    if (!this._deferred) return;
    this._deferred = false;
    this._s.hurried = true;
    this._h.state.coldOpenHolds = true;
    this._sunset.setVisible(true);
    this._paint();
  }

  /** The round's story clock for the cage: it waits for the fling. */
  arcClockMs(): number {
    return arcClockMs(this._s);
  }

  /** While he is on the stage the water can reach him (he flinches and glares, no more); null once he has gone. */
  hittable(): Hittable | null {
    if (this._over || this._deferred || !onStage(this._s)) return null;
    const box = this._actor.box;
    this._hit.x = box.x;
    this._hit.y = box.y;
    this._hit.r = this._actor.height * HIT_RADIUS_SHARE * box.scale;
    return this._hit;
  }

  /** A target was popped: the first treat pays out the lent blaster (nothing is lent when launchers are won: `LentBlaster`). */
  onKill(kind: string): void {
    if (kind === 'treat' && !holdsWaves(this._s)) this._lend.start();
  }

  /** The blaster fired: he is hurried along. Only a bomb that reaches him makes him flinch. */
  onShot(): void {
    this._pressed = true;
  }

  /** A bomb burst on him at (x, y): soaked for a moment, then a glare. Splash everything: it pays a little. */
  private _splashed(x: number, y: number): void {
    if (!hitOpen(this._s)) return;
    const fx = this._h.fx;
    fx.splash(x, y, 14, 1.3);
    fx.ring(x, y, 1.4, COLOUR.cloud);
    fx.float(x, y - 40, `+${formatCount(this._h.pay(SOAK_HIT_GOLD, x, y), 6)}`);
    fx.kick(false);
    this._h.audio.splashOn('heavy', VILLAIN_VOICE_PX, x, view.width);
  }

  update(dtMs: number): void {
    const h = this._h;
    this._lend.update(dtMs);
    if (this._deferred) return void (this._pressed = false);
    if (!holdsWaves(this._s)) this._giftCheck(dtMs);
    if (this._closeUp && !this._over) this._closeUp.step(this._s, dtMs, this._actor);
    if (this._over) return;
    const ev = stepOpen(this._s, dtMs, this._pressed, h.state.freezeMs > 0);
    this._pressed = false;
    if (ev.landed) this._thud();
    if (ev.flung) h.drama()?.play(afterFlingRows(this._s.times, this._s.cageDelayMs));
    if (ev.retreating) h.state.coldOpenHolds = false;
    if (ev.done) return this._end();
    this._paint();
  }

  private _paint(): void {
    const s = this._s;
    const pose = villainPose(s);
    const actor = this._actor;
    actor.place(pose);
    const k = cageFlightK(s);
    if (k > 0 && !this._closeUp) actor.carryAway(k);
    actor.shadow(shadowAlpha(s), s.ms, shadowOut(s));
    this._sunset.setAlpha(sunsetAlpha(s));
    const feet = actor.box.y + (actor.height * pose.scale) / 2;
    this._plate.show(actor.box.x, feet + PLATE_GAP_PX, plateK(s), view.left, view.right);
  }

  /** He lands: the same thud the boss fight opens with. */
  private _thud(): void {
    const p = this._actor.box;
    this._h.fx.kick(true);
    this._h.fx.ring(p.x, p.y, 4, COLOUR.cloud);
    waterSound.impact('skin', 0, 1);
  }

  /** The shadow has faded: his pictures go, the loan (if any) runs on. */
  private _end(): void {
    if (this._over) return;
    this._over = true;
    this._h.scene.input.off('pointerdown', this._onDown);
    this._actor.destroy();
    this._plate.destroy();
    this._sunset.destroy();
  }

  /** With no launcher to win, a prize drifts in if no treat has been popped by then (the loan starts when it is popped). */
  private _giftCheck(dtMs: number): void {
    this._sinceLeftMs += dtMs;
    if (this._gifted || this._lend.started || this._sinceLeftMs < PRIZE.giftAfterMs) return;
    this._gifted = true;
    const b = this._h.bounds;
    const at = { x: view.centreX, y: b.top + (b.bottom - b.top) * 0.4 };
    this._h.field().spawn(PRIZE.giftId, { speedScale: 1, hpScale: 1, at });
    this._h.fx.ring(at.x, at.y, 3, COLOUR.sunnyGold);
  }

  destroy(): void {
    this._h.state.coldOpenHolds = false;
    this._h.state.lendTier = 0;
    this._lend.destroy();
    this._closeUp?.destroy();
    this._end();
  }
}

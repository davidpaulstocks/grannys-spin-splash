/**
 * The start of every place says one thing: get the empty chair (owner, 2026-12-19: "it looks like
 * you cannot really move between one and the other, so it is unclear what you are being asked to
 * do"). The chair wears a pulsing gold ring and a bouncing arrow (the musician already playing is
 * left alone). A painted hand shows the gesture for the device, over and over until the chair is
 * bought: on a phone the touch coach drags the gun toward the chair with the crosshair moving in
 * step and then presses FIRE (touch/TouchCoach); with a mouse the hand slides to the chair and
 * presses it. Rules: chairGuideRules.ts.
 */

import Phaser from 'phaser';

import type { ConcertKit } from '../concertKit.types';
import { resumed } from '../resume/concertResume';
import { TeachHand } from './TeachHand';
import { view } from '../../../utils/view';
import { NagTrail } from './NagTrail';
import { NeedChip } from './NeedChip';
import { NEED_CHIP } from './teach.data';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import { ObjectiveGuide } from './ObjectiveGuide';
import {
  ESCALATE,
  nagStrength,
  nextAway,
  reachDemoDue,
  repeatDue,
  sparkleDue,
} from './nagEscalation';
import { nagKey, nagShows, tickNag, type NagClock } from './targetNag';
import type { Objective } from './objective';
import {
  aimedAtChair,
  handClock,
  handShows,
  needChipPoint,
  needRemaining,
  ringShows,
  TOUCH_ACTIVE_MS,
  type GuideInput,
} from './chairGuideRules';

/** What the guide may ask of a phone's controls (ConcertTouch.guide). */
export interface TouchGuide {
  /** True when the phone's controls are the player's (so the hand is the coach's drag). */
  readonly handled: boolean;
  /** True while the phone's own demo (tutorial or glove) is on screen: no other hand may show then. */
  readonly demoShowing?: boolean;
  /** Tells the coach where the chair is and whether the demo should show now (null target: not guiding). */
  guide(target: { x: number; y: number } | null, wanted: boolean, reachable?: boolean): void;
}

/** With no aim yet the trail starts this far above the screen's foot, px. */
const TRAIL_FOOT_PX = 160;

export class ChairGuide {
  private readonly _marks: ObjectiveGuide;
  private readonly _openedAt: number;
  private readonly _seatsAtOpen: number;
  private _lastInput: number;
  private _aimedEver = resumed(); // a turn of the phone is not a new player
  private _hand: TeachHand | null = null;
  private _chair: Objective | null = null;
  private _demoShown = false;
  /** How long the current objective has waited unhit, and the hand that taps it once it has waited long enough. */
  private _nag: NagClock = { key: null, ms: 0 };
  private _nagHand: TeachHand | null = null;
  private readonly _trail: NagTrail;
  private readonly _chip: NeedChip;
  private _lastNow = 0;
  /** How long the aim has stayed away from the objective, and until when the one-time reach demo is held on (ms). */
  private _away = 0;
  private _reachUntil = -Infinity;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _touch: TouchGuide,
    /** How long the chair has been nearly affordable and unbought (mercy/), or null: re-points the hand and ring at it. */
    private readonly _nudged: () => number | null = () => null,
    /** A padlock waits for the band: a quiet (not only a stopped) instrument may be the objective. */
    private readonly _waitingPadlock: () => boolean = () => false,
    /** A seat or crate for the objective is affordable now but not bought. */
    private readonly _buyable: () => boolean = () => false,
    /** How many missing musicians a waiting padlock forgives now (mercy/). */
    private readonly _forgive: () => number = () => 0,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    this._lastInput = scene.time.now;
    this._seatsAtOpen = _kit.wall.spinners.length;
    this._marks = new ObjectiveGuide(_kit);
    this._trail = new NagTrail(scene);
    this._chip = new NeedChip(scene);
    const touch = (): void => {
      this._lastInput = scene.time.now;
    };
    scene.input.on('pointermove', touch);
    scene.input.on('pointerdown', touch);
    scene.input.keyboard?.on('keydown', touch);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.input.off('pointermove', touch);
      scene.input.off('pointerdown', touch);
      scene.input.keyboard?.off('keydown', touch);
      this._putHand();
      this._nagHand?.stop();
      this._nagHand = null;
      this._trail.destroy();
      this._chip.destroy();
    });
  }

  /** The objective every hand points at now (null: none). */
  get objective(): ObjectiveGuide {
    return this._marks;
  }

  /** One frame (scene clock `now`, ms). */
  update(now: number, playMs: number): void {
    const kit = this._kit;
    this._marks.choose(now, playMs, this._waitingPadlock(), this._buyable());
    this._chair = this._marks.objective;
    const dt = Math.min(100, Math.max(0, now - this._lastNow));
    this._lastNow = now;
    const waitedBefore = this._nag.ms;
    this._nag = tickNag(
      this._nag,
      nagKey(this._chair?.kind ?? null, this._chair?.id ?? null, kit.wall.spinners.length),
      dt,
    );
    const handPt = kit.input.hasAimed() ? kit.fire.hand : null;
    const onChair =
      handPt !== null &&
      this._chair !== null &&
      aimedAtChair(handPt, this._marks.point ?? this._chair, this._chair.radius);
    // The touch demo steers the crosshair itself: only the player's own aim counts.
    const own = onChair && !(this._touch.handled && this._demoShown);
    // The last thing to do (a waiting padlock wants a quiet instrument): ring at once, hand soon, and a chip saying how many.
    const padlockQuiet = this._waitingPadlock() && this._chair?.kind === 'instrument';
    if (own) this._aimedEver = true;
    this._away = this._nag.ms === 0 ? 0 : nextAway(this._away, onChair, dt);
    const input: GuideInput = {
      chair: this._chair !== null,
      boughtHere: Math.max(0, kit.wall.spinners.length - this._seatsAtOpen),
      now,
      openedAt: this._openedAt,
      lastInputAt: this._lastInput,
      aimedEver: this._aimedEver,
      aimingNow: own && this._marks.settled,
      touchActive: this._touch.handled && now - this._lastInput < TOUCH_ACTIVE_MS,
      nudgedForMs: this._nudged(),
      padlockQuiet,
    };
    const scheduled = handClock(input) !== null || this._touch.demoShowing === true;
    const nagOn = nagShows({
      clock: this._nag,
      settled: this._marks.settled,
      otherHand: scheduled,
      steering: kit.input.hasAimed(),
      padlockQuiet,
    });
    const strength = nagStrength(nagOn, this._nag.ms, this._away);
    this._escalate(now, waitedBefore, nagOn);
    this._drawMarks(now, input, nagOn, strength);
    this._needChip(padlockQuiet && !this._marks.settled);
    this._tapHand(nagOn);
    const wanted = handShows(handClock(input)) || now < this._reachUntil;
    // The dotted trail runs wherever a hand is shown, from the aim (or the stage's foot before any aim).
    const trailOn = nagOn || wanted;
    this._trail.show(
      trailOn ? (handPt ?? { x: view.centreX, y: view.bottom - TRAIL_FOOT_PX }) : null,
      trailOn ? this._marks.point : null,
    );
    this._demoShown = wanted;
    if (this._touch.handled) {
      this._touch.guide(
        this._marks.point,
        wanted && this._marks.reachablePoint !== null,
        this._marks.reachablePoint !== null,
      );
      this._putHand();
    } else {
      this._touch.guide(null, false, false);
      this._deskHand(wanted);
    }
  }

  /** The chip over the arrow: how many instruments the waiting padlock still needs playing. */
  private _needChip(on: boolean): void {
    const o = this._chair;
    const at = this._marks.point;
    if (!on || !o || !at) return this._chip.show(null, 0);
    // A padlock breaks when enough instruments are at FULL speed (ConcertPadlocks), not merely playing.
    const playing = this._kit.wall.spinners.filter(
      (s) => s.playingState === SpinnerState.FULL,
    ).length;
    const left = needRemaining(this._kit.wall.spinners.length, this._forgive(), playing);
    this._chip.show(
      needChipPoint(
        at,
        o.radius,
        NEED_CHIP.aboveArrowPx + NEED_CHIP.arrowRoom,
        NEED_CHIP.belowPx,
        view.top + NEED_CHIP.topBarPx,
      ),
      left,
    );
  }

  private _drawMarks(now: number, input: GuideInput, nagOn: boolean, strength: number): void {
    this._marks.mark(now, ringShows(input) || nagOn, strength === 2);
  }

  /** The never-silent prompt (nagEscalation.ts): a pop at 12 s and every 8 s, a sparkle on a buyable chair, the reach demo once. */
  private _escalate(now: number, waitedBefore: number, nagOn: boolean): void {
    const o = this._chair;
    if (!o || !nagOn) return;
    const at = this._marks.point ?? o;
    const buyable = (o.kind === 'chair' || o.kind === 'prize') && this._buyable();
    if (
      sparkleDue(waitedBefore, this._nag.ms, buyable) ||
      repeatDue(waitedBefore, this._nag.ms, this._away)
    )
      this._kit.fx.burstAt(at.x, at.y, o.radius);
    if (reachDemoDue(waitedBefore, this._nag.ms, this._away) && this._touch.handled)
      this._reachUntil = now + ESCALATE.reachDemoMs;
  }

  /** The hand that taps ON a target the player has left unhit (targetNag.ts): fingertip on its centre. */
  private _tapHand(on: boolean): void {
    if (on && !this._nagHand && this._chair) {
      this._nagHand = new TeachHand(
        this._kit.scene,
        () => this._marks.point,
        this._chair.kind === 'prize' || this._chair.kind === 'chair',
      );
    } else if (!on && this._nagHand) {
      this._nagHand.stop();
      this._nagHand = null;
    }
  }

  private _deskHand(wanted: boolean): void {
    if (wanted && !this._hand && this._chair) {
      this._hand = new TeachHand(
        this._kit.scene,
        () => this._marks.point,
        this._chair.kind === 'prize',
      );
    } else if (!wanted) this._putHand();
  }

  private _putHand(): void {
    this._hand?.stop();
    this._hand = null;
  }
}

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
import { ObjectiveGuide } from './ObjectiveGuide';
import { nagKey, nagShows, tickNag, type NagClock } from './targetNag';
import type { Objective } from './objective';
import {
  aimedAtChair,
  handClock,
  handShows,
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
  private _lastNow = 0;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _touch: TouchGuide,
    /** How long the chair has been nearly affordable and unbought (mercy/), or null: re-points the hand and ring at it. */
    private readonly _nudged: () => number | null = () => null,
    /** A padlock waits for the band: a quiet (not only a stopped) instrument may be the objective. */
    private readonly _waitingPadlock: () => boolean = () => false,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    this._lastInput = scene.time.now;
    this._seatsAtOpen = _kit.wall.spinners.length;
    this._marks = new ObjectiveGuide(_kit);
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
    });
  }

  /** The objective every hand points at now (null: none). */
  get objective(): ObjectiveGuide {
    return this._marks;
  }

  /** One frame (scene clock `now`, ms). */
  update(now: number, playMs: number): void {
    const kit = this._kit;
    this._marks.choose(now, playMs, this._waitingPadlock());
    this._chair = this._marks.objective;
    const dt = Math.min(100, Math.max(0, now - this._lastNow));
    this._lastNow = now;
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
    if (own) this._aimedEver = true;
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
    };
    const scheduled = handClock(input) !== null || this._touch.demoShowing === true;
    const nagOn = nagShows({
      clock: this._nag,
      settled: this._marks.settled,
      otherHand: scheduled,
      steering: kit.input.hasAimed(),
    });
    this._drawMarks(now, input, nagOn);
    this._tapHand(nagOn);
    const wanted = handShows(handClock(input));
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

  private _drawMarks(now: number, input: GuideInput, nagOn: boolean): void {
    this._marks.mark(now, ringShows(input) || nagOn);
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

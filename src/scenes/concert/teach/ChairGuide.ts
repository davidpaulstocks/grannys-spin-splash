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

import { addBaked, BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { ConcertKit } from '../concertKit.types';
import { TeachHand } from './TeachHand';
import { TEACH_DEPTH } from './teach.data';
import {
  aimedAtChair,
  handClock,
  handShows,
  ringShows,
  TOUCH_ACTIVE_MS,
  type GuideInput,
} from './chairGuideRules';

const RING_KEY = 'chair-guide-ring';
const ARROW_KEY = 'chair-guide-arrow';
const RING_STROKE = 7;
const ARROW_PX = 26;
const PULSE = { period: 900, amount: 0.1, alpha: 0.9 } as const;
const BOUNCE = { period: 700, px: 12, gap: 30 } as const;

/** What the guide may ask of a phone's controls (ConcertTouch.guide). */
export interface TouchGuide {
  /** True when the phone's controls are the player's (so the hand is the coach's drag). */
  readonly handled: boolean;
  /** Tells the coach where the chair is and whether the demo should show now (null target: not guiding). */
  guide(target: { x: number; y: number } | null, wanted: boolean): void;
}

export class ChairGuide {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private readonly _openedAt: number;
  private readonly _seatsAtOpen: number;
  private _lastInput: number;
  private _aimedEver = false;
  private _hand: TeachHand | null = null;
  private _chair: { x: number; y: number; radius: number } | null = null;
  private _demoShown = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _touch: TouchGuide,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    this._lastInput = scene.time.now;
    this._seatsAtOpen = _kit.wall.spinners.length;
    bakeGraphics(scene, ARROW_KEY, ARROW_PX + 6, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).lineStyle(4, COLOUR.ink, 1);
      const pts = [
        { x: 0, y: ARROW_PX },
        { x: -ARROW_PX * 0.8, y: -ARROW_PX * 0.5 },
        { x: ARROW_PX * 0.8, y: -ARROW_PX * 0.5 },
      ];
      g.fillPoints(pts, true).strokePoints(pts, true);
    });
    this._ring = addBaked(scene, this._ringKey(60))
      .setDepth(TEACH_DEPTH - 3)
      .setVisible(false);
    this._arrow = addBaked(scene, ARROW_KEY)
      .setDepth(TEACH_DEPTH - 3)
      .setVisible(false);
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
      this._ring.destroy();
      this._arrow.destroy();
    });
  }

  private _ringKey(radius: number): string {
    const key = `${RING_KEY}|${Math.round(radius)}`;
    bakeGraphics(this._kit.scene, key, radius + RING_STROKE + 4, (g) => {
      g.lineStyle(RING_STROKE, COLOUR.sunnyGold, 1).strokeCircle(0, 0, radius);
      g.lineStyle(2, COLOUR.ink, 0.85).strokeCircle(0, 0, radius + RING_STROKE / 2 + 1);
    });
    return key;
  }

  /** One frame (scene clock `now`, ms). */
  update(now: number): void {
    const kit = this._kit;
    const chair = kit.ghost.spot;
    this._chair = chair;
    const handPt = kit.input.hasAimed() ? kit.fire.hand : null;
    const onChair =
      handPt !== null &&
      this._chair !== null &&
      aimedAtChair(handPt, this._chair, this._chair.radius);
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
      aimingNow: own,
      touchActive: this._touch.handled && now - this._lastInput < TOUCH_ACTIVE_MS,
    };
    this._marks(now, input);
    const wanted = handShows(handClock(input));
    this._demoShown = wanted;
    if (this._touch.handled) {
      this._touch.guide(this._chair, wanted);
      this._putHand();
    } else {
      this._touch.guide(null, false);
      this._deskHand(wanted);
    }
  }

  private _marks(now: number, input: GuideInput): void {
    const chair = this._chair;
    const show = chair !== null && ringShows(input);
    this._ring.setVisible(show);
    this._arrow.setVisible(show);
    if (!show || !chair) return;
    const beat = Math.sin((now / PULSE.period) * Math.PI * 2);
    this._ring
      .setPosition(chair.x, chair.y)
      .setScale((BAKED_SCALE * (chair.radius + 8) * (1 + PULSE.amount * beat)) / 60)
      .setAlpha(PULSE.alpha);
    const bounce = Math.abs(Math.sin((now / BOUNCE.period) * Math.PI)) * BOUNCE.px;
    this._arrow
      .setPosition(chair.x, chair.y - chair.radius - BOUNCE.gap - bounce)
      .setScale(BAKED_SCALE);
  }

  private _deskHand(wanted: boolean): void {
    if (wanted && !this._hand && this._chair) {
      this._hand = new TeachHand(this._kit.scene, () => this._chair, false);
    } else if (!wanted) this._putHand();
  }

  private _putHand(): void {
    this._hand?.stop();
    this._hand = null;
  }
}

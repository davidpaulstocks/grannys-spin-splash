/**
 * The one-thumb tutorial, icon only (owner, 2026-12-19: "I still didn't see any coach marks or
 * arrows... press to start the water, then up, left, down, right"). Three beats: PRESS (a ring on
 * the gun, a painted hand pushes down, the water starts), MOVE (four gold arrows round the gun light
 * in turn, up, left, down, right, while the hand drags and the crosshair and jet follow), LIFT (the
 * hand rises, the water stops, the arrows fade). It plays at once for a first-ever touch player and
 * again, shorter, when the thumb has been idle or has not dragged. The same four arrows also flash
 * with every real drag, so the control visibly answers the thumb. Rules: tutorialRules.ts.
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { handPicture } from '../../../ui/GhostFinger';
import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { bakeTutorialArt, TUT_ARROW_KEY, TUT_CROSS_KEY, TUT_RING_KEY } from './tutorialArt';
import { resumed } from '../resume/concertResume';
import { DragTracker } from './DragTracker';
import { RING_GROW, RING_MS } from '../teach/teach.data';
import { pulseRing } from '../teach/teachArt';
import type { ConcertKit } from '../concertKit.types';
import {
  ARROW_DIRS,
  arrowBaseAlpha,
  arrowIntensities,
  loopedFrame,
  tutorialFrame,
  tutorialLength,
  tutorialWants,
  tutLearned,
  type TutFrame,
} from './tutorialRules';
import {
  TUT_AIM_TRAVEL,
  TUT_ALPHA,
  TUT_ARROW,
  TUT_CROSS,
  TUT_DEPTH,
  TUT_FIRST_MINUTE_MS,
  TUT_FLASH_FADE_MS,
  TUT_FLASH_PEAK,
  TUT_FLASH_PEAK_LATER,
  TUT_FLASH_POP,
  TUT_HAND_SCALE,
  TUT_HAND_TRAVEL,
  TUT_LOOP_GAP_MS,
  TUT_REACH_HAND_MAX,
  TUT_REACH_HAND_SHARE,
  TUT_RING,
} from './tutorial.data';
import type { Pt } from './touchRules';

const SAVED = 'thumb';
/** Arrow image rotations for up, left, down, right (the picture points up). */
const ROTATIONS = [0, -Math.PI / 2, Math.PI, Math.PI / 2] as const;

/** The later of two optional times. */
function latest(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  return b === null ? a : Math.max(a, b);
}

/** What the demo asks of the controls this frame. */
export interface TutOut {
  /** The demo is on screen (so it, not the chair guide, owns the hand). */
  readonly active: boolean;
  readonly aim: Pt | null;
  readonly jet: boolean;
}

export class ThumbTutorial {
  private readonly _arrows: Phaser.GameObjects.Image[] = [];
  private readonly _cross: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _hand: Phaser.GameObjects.Container;
  private readonly _openedAt: number;
  private readonly _level = [0, 0, 0, 0];
  private readonly _drag: DragTracker;
  private _demoEndAt: number | null = null;
  private _replays = 0;
  private _rounds = 0;
  private _run: { short: boolean; start: number } | null = null;
  private _savedLearned: boolean;
  private _rippled = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _grip: () => Pt,
    /** The one thing the player is told to hit (teach/ObjectiveGuide): the demo drags the crosshair onto it. */
    private readonly _objective: () => Pt | null = () => null,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    this._drag = new DragTracker(scene, () => {
      this._run = null;
    });
    this._savedLearned = saveManager.load().teachDone.includes(SAVED) || resumed();
    if (this._savedLearned) {
      this._drag.dragsDone = 2;
      this._drag.pressed = true;
    }
    bakeTutorialArt(scene);
    for (let i = 0; i < 4; i += 1) {
      this._arrows.push(
        addBaked(scene, TUT_ARROW_KEY)
          .setRotation(ROTATIONS[i])
          .setDepth(TUT_DEPTH - 1)
          .setAlpha(0),
      );
    }
    this._ring = addBaked(scene, TUT_RING_KEY)
      .setDepth(TUT_DEPTH - 2)
      .setVisible(false);
    this._cross = addBaked(scene, TUT_CROSS_KEY)
      .setDepth(TUT_DEPTH - 3)
      .setVisible(false);
    this._hand = scene.add
      .container(0, 0, [handPicture(scene)])
      .setDepth(TUT_DEPTH)
      .setScale(TUT_HAND_SCALE)
      .setVisible(false);
  }

  /** True once the demo has played through once or the player has dragged: the chair guide may go on. */
  get released(): boolean {
    return this._rounds >= 1 || this._drag.dragsDone >= 1 || tutLearned(this._facts(0));
  }

  private _facts(now: number): Parameters<typeof tutorialWants>[0] {
    return {
      now,
      openedAt: this._openedAt,
      touching: this._drag.touching,
      lastActivityAt: latest(this._drag.lastAt, this._demoEndAt),
      dragsDone: this._drag.dragsDone,
      pressed: this._drag.pressed,
      replays: this._replays,
    };
  }

  /** Where the demo's crosshair starts: the middle of the wall. */
  private _aimStart(): Pt {
    const sp = this._kit.wall.spinners;
    if (!sp.length) return { x: view.centreX, y: view.centreY };
    let top = Infinity;
    let bottom = -Infinity;
    for (const s of sp) {
      top = Math.min(top, s.y);
      bottom = Math.max(bottom, s.y);
    }
    return { x: view.centreX, y: (top + bottom) / 2 };
  }

  /** One frame; `on` is true while the touch controls are on screen. */
  update(time: number, delta: number, on: boolean): TutOut {
    const facts = this._facts(time);
    if (this._run === null && on) {
      const wants = tutorialWants(facts);
      if (wants) this._run = { short: wants === 'short', start: time };
    }
    if (this._run && !on) this._run = null;
    let frame: TutFrame | null = null;
    if (this._run) {
      const ms = time - this._run.start;
      const full = !this._run.short;
      frame = full ? loopedFrame(ms, false) : tutorialFrame(ms, true);
      const round = tutorialLength(!full) + (full ? TUT_LOOP_GAP_MS : 0);
      this._rounds = Math.max(this._rounds, Math.floor(ms / round));
      if (frame.done) {
        this._rounds = Math.max(this._rounds, 1);
        this._replays += 1;
        this._demoEndAt = time;
        this._run = null;
        frame = null;
      }
    }
    if (tutLearned(facts) && !this._savedLearned) {
      this._savedLearned = true;
      const save = saveManager.load();
      saveManager.save({ ...save, teachDone: [...save.teachDone, SAVED] });
    }
    this._arrowsAndCross(time, delta, on, frame);
    return this._demo(frame, on);
  }

  private _arrowsAndCross(time: number, delta: number, on: boolean, frame: TutFrame | null): void {
    const grip = this._grip();
    const sinceOpen = time - this._openedAt;
    this._drag.decay(delta);
    const target = arrowIntensities(this._drag.vel.x, this._drag.vel.y);
    const fade = Math.exp(-delta / TUT_FLASH_FADE_MS);
    const learned = tutLearned(this._facts(time));
    const base = arrowBaseAlpha(learned, sinceOpen, TUT_FIRST_MINUTE_MS, TUT_ALPHA);
    const peak = sinceOpen < TUT_FIRST_MINUTE_MS ? TUT_FLASH_PEAK : TUT_FLASH_PEAK_LATER;
    for (let i = 0; i < 4; i += 1) {
      this._level[i] = Math.max(target[i], this._level[i] * fade);
      const d = ARROW_DIRS[i];
      let alpha = base + (Math.max(base, peak) - base) * this._level[i];
      let pop = 1 + TUT_FLASH_POP * this._level[i];
      if (frame) {
        const lit = frame.lit === i;
        alpha = (lit ? 1 : TUT_ALPHA.demo) * frame.arrows;
        pop = lit ? 1 + TUT_FLASH_POP : 1;
      }
      this._arrows[i]
        .setVisible(on && alpha > 0.01)
        .setAlpha(alpha)
        .setScale(BAKED_SCALE * pop)
        .setPosition(grip.x + d.x * TUT_ARROW.radius, grip.y + d.y * TUT_ARROW.radius);
    }
    const crossOn = on && sinceOpen < TUT_FIRST_MINUTE_MS;
    this._cross
      .setVisible(crossOn)
      .setAlpha(TUT_CROSS.alpha)
      .setScale(BAKED_SCALE * TUT_CROSS.scale * 2)
      .setPosition(grip.x, grip.y + TUT_CROSS.drop);
  }

  private _demo(frame: TutFrame | null, on: boolean): TutOut {
    const grip = this._grip();
    this._hand.setVisible(on && frame !== null);
    this._ring.setVisible(on && frame !== null);
    if (!frame || !on) return { active: false, aim: null, jet: false };
    const pulse = 1 + 0.1 * Math.sin((this._kit.scene.time.now / TUT_RING.pulseMs) * Math.PI * 2);
    this._ring
      .setPosition(grip.x, grip.y)
      .setScale(BAKED_SCALE * pulse * (1 + 0.12 * frame.handDown))
      .setAlpha(TUT_RING.alpha * frame.handAlpha);
    const lift = 70 * (1 - frame.handDown);
    const start = this._aimStart();
    const found = this._objective();
    const goal = found ?? start;
    const toGoal = { x: goal.x - start.x, y: goal.y - start.y };
    const far = Math.hypot(toGoal.x, toGoal.y);
    // The finger moves less than the crosshair, as in the real drag; the crosshair itself lands on the objective.
    const handShare = far > 0 ? Math.min(far * TUT_REACH_HAND_SHARE, TUT_REACH_HAND_MAX) / far : 0;
    this._hand
      .setPosition(
        grip.x + frame.offset.x * TUT_HAND_TRAVEL + toGoal.x * handShare * frame.reach,
        grip.y + frame.offset.y * TUT_HAND_TRAVEL + toGoal.y * handShare * frame.reach - lift,
      )
      .setScale(
        TUT_HAND_SCALE * (1 + 0.1 * (1 - frame.handDown)) * (frame.handDown > 0.9 ? 0.9 : 1),
      )
      .setAlpha(frame.handAlpha);
    const rippling = frame.ripple && found !== null;
    if (rippling && !this._rippled) this._ripple(goal);
    this._rippled = rippling;
    const steer = frame.phase === 'press' || frame.phase === 'move' || frame.phase === 'reach';
    const aim = steer
      ? {
          x: start.x + frame.offset.x * TUT_AIM_TRAVEL + toGoal.x * frame.reach,
          y: start.y + frame.offset.y * TUT_AIM_TRAVEL + toGoal.y * frame.reach,
        }
      : null;
    return { active: true, aim, jet: frame.jet };
  }

  /** The press ripple where the crosshair has come to rest on the objective. */
  private _ripple(at: Pt): void {
    const scene = this._kit.scene;
    const ring = pulseRing(scene, false)
      .setPosition(at.x, at.y)
      .setDepth(TUT_DEPTH - 4);
    scene.tweens.add({
      targets: ring,
      scale: BAKED_SCALE * RING_GROW,
      alpha: 0,
      duration: RING_MS,
      onComplete: () => ring.destroy(),
    });
  }

  destroy(): void {
    this._drag.destroy();
    for (const a of this._arrows) a.destroy();
    this._cross.destroy();
    this._ring.destroy();
    this._hand.destroy();
  }
}

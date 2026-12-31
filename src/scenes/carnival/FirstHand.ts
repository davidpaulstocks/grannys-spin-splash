/** The hint hand: points at the field and presses once, until the first shot (never blocks input). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../ui/hand.data';
import { fromBottom, view } from '../../utils/view';
import type { CtlVariant } from './controls/variant';
import { FIRST_SHOT_GRACE_MS } from './carnival.data';
import { soloHand } from './soloHand';

const DEPTH = 80;
const FADE_IN_MS = 300;
const FADE_DELAY_MS = 400;
const PRESS_PX = 26;
const PRESS_MS = 360;
const PRESS_DELAY_MS = 700;
/** The hand that follows a moving thing: how far it lifts between taps, a tap's length, and its way in. */
const FOLLOW = { liftPx: 30, tapMs: 480, inMs: 140 } as const;

/** Where the hand starts for each scheme. */
function startFor(v: CtlVariant): [number, number] {
  if (v === 'sling') return [view.centreX, view.top + (view.bottom - view.top) * 0.5];
  if (v === 'stick') return [view.left + 110, fromBottom(720 - 104 - 66)];
  return [view.centreX, view.centreY];
}

/** What the hand does: a press, a pull straight back (down), a small push of the stick. */
const MOVES: Record<
  CtlVariant,
  { dx: number; dy: number; ms: number; yoyo: boolean; hold: number }
> = {
  tap: { dx: 0, dy: PRESS_PX, ms: PRESS_MS, yoyo: true, hold: 0 },
  point: { dx: 0, dy: PRESS_PX, ms: PRESS_MS, yoyo: true, hold: 0 },
  flick: { dx: 0, dy: PRESS_PX, ms: PRESS_MS, yoyo: true, hold: 0 },
  sling: { dx: 0, dy: 150, ms: 800, yoyo: false, hold: 250 },
  stick: { dx: 46, dy: -46, ms: 700, yoyo: true, hold: 200 },
};

/** What the scene needs of a hint: it can be told the first shot has gone. */
export interface HintHand {
  dismiss(): void;
  update?(runMs: number): void;
}

/** The same hand pressing on something that moves: `step` puts its fingertip on it each frame. */
export class FollowHand {
  private readonly _img: Phaser.GameObjects.Image | null;
  private _ms = 0;

  constructor(scene: Phaser.Scene) {
    this._img = scene.textures.exists(SPRITE_KEYS.hintHand)
      ? scene.add
          .image(0, 0, SPRITE_KEYS.hintHand)
          .setDepth(DEPTH)
          .setOrigin(HAND_TIP.x, HAND_TIP.y)
          .setAlpha(0)
      : null;
    if (!this._img) return;
    this._img.setScale(HAND_DISPLAY_HEIGHT / this._img.height);
    // The sling's own hand may be up: one hand at a time.
    soloHand(scene, this._img);
  }

  /** One frame, real ms, over (x, y): it comes in quickly and taps twice a second. */
  step(x: number, y: number, dtMs: number): void {
    this._ms += dtMs;
    const off = FOLLOW.liftPx * (0.5 + 0.5 * Math.cos((this._ms / FOLLOW.tapMs) * Math.PI * 2));
    this._img?.setPosition(x, y + off).setAlpha(Math.min(1, this._ms / FOLLOW.inMs));
  }

  destroy(): void {
    this._img?.destroy();
  }
}

export class FirstHand implements HintHand {
  private _img: Phaser.GameObjects.Image | null = null;

  /** The hint shows the gesture of the scheme in use: a press (tap, flick), a pull back (sling), a thumb on the stick. */
  constructor(scene: Phaser.Scene, variant: CtlVariant = 'tap') {
    if (!scene.textures.exists(SPRITE_KEYS.hintHand)) return;
    const h = scene.add
      .image(...startFor(variant), SPRITE_KEYS.hintHand)
      .setDepth(DEPTH)
      .setOrigin(HAND_TIP.x, HAND_TIP.y);
    h.setScale(HAND_DISPLAY_HEIGHT / h.height).setAlpha(0);
    scene.tweens.add({ targets: h, alpha: 1, duration: FADE_IN_MS, delay: FADE_DELAY_MS });
    const move = MOVES[variant];
    scene.tweens.add({
      targets: h,
      x: `+=${move.dx}`,
      y: `+=${move.dy}`,
      duration: move.ms,
      yoyo: move.yoyo,
      hold: move.hold,
      repeat: -1,
      repeatDelay: move.yoyo ? 0 : 450,
      ease: 'Sine.easeInOut',
      delay: PRESS_DELAY_MS,
    });
    this._img = h;
  }

  /** The picture, for telling this hand from another. */
  get image(): Phaser.GameObjects.Image | null {
    return this._img;
  }

  /** The first shot has gone: the hand leaves for good. */
  dismiss(): void {
    this._img?.destroy();
    this._img = null;
  }

  /** Fades it out if the run is well under way without a shot. */
  update(runMs: number): void {
    if (this._img && runMs > FIRST_SHOT_GRACE_MS) this._img.setAlpha(0);
  }
}

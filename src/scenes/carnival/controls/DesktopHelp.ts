/**
 * The mouse player's first minute (P6, plan bet C part 5). 24b: only 73% of desktop plays ever moved the
 * mouse over the game and a quarter of idlers left. So: (1) the first mouse movement over the game makes
 * the launcher throw one demonstration shot at what the cursor is on (the caller wraps it in
 * `automaticShot`, so Poki is not told play began; `gameplayStart` waits for the first real press); (2) a
 * pulsing picture of a mouse button sits at the cursor whenever the player has not pressed for about 2 s
 * (until they are practised); (3) after three clicks and no hold, the same picture shows held down once;
 * (4) a tap of Space throws at the cursor like a click (holding it already streams, see `CarnivalFire`).
 * Pure rules in `desktopRules.ts`.
 */

import type Phaser from 'phaser';

import { DEMO_SHOT_ON, demoDue, hintDue, holdHintDue, HOLD_HINT_MS } from './desktopRules';
import { deskClicking } from '../deskclick/deskclickRules';
import { DESK_ASSIST, deskHandShowing, deskOwnsHints } from '../deskfirst/deskfirstState';
import { MOUSE_HINT_ART, bakeMouseHintArt } from './cursor/mouseHintArt';

const DEPTH = 93;
const OFFSET = { x: 44, y: 40 };

/** What the help needs of the scheme and the scene. */
export interface DesktopHelpHost {
  /** The cursor's stage point when the mouse is over the stage, else null. */
  stagePoint(): { x: number; y: number } | null;
  ownShots(): number;
  playing(): boolean;
  coldOpen(): boolean;
  /** Throws the demonstration shot at the point. */
  demo(at: { x: number; y: number }): void;
  /** A throw at the cursor from a Space tap. */
  space(at: { x: number; y: number }): void;
}

let demoDone = false;

export class DesktopHelp {
  private readonly _img: Phaser.GameObjects.Image;
  private _movedAt = -1;
  private _lastPress: number;
  private _presses = 0;
  private _clicks = 0;
  private _holds = 0;
  private _holdShown = false;
  private _holdUntil = 0;
  private readonly _onMove = (p: Phaser.Input.Pointer): void => {
    if (!p.wasTouch && this._movedAt < 0) this._movedAt = this._scene.time.now;
  };
  private readonly _onDown = (p: Phaser.Input.Pointer): void => {
    if (!p.wasTouch) this.pressed();
  };
  private readonly _onSpace = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    this.pressed();
    const at = this._h.stagePoint();
    if (at) this._h.space(at);
  };

  private readonly _onAssist = (at: { x: number; y: number }): void => this._h.demo(at);

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _h: DesktopHelpHost,
  ) {
    bakeMouseHintArt(_scene);
    this._lastPress = _scene.time.now;
    this._img = _scene.add
      .image(0, 0, MOUSE_HINT_ART.up)
      .setDepth(DEPTH)
      .setVisible(false)
      .setScrollFactor(1);
    _scene.input.on('pointermove', this._onMove);
    _scene.input.on('pointerdown', this._onDown);
    _scene.input.keyboard?.on('keydown-SPACE', this._onSpace);
    _scene.events.on(DESK_ASSIST, this._onAssist);
  }

  /** Any press resets the idle clock. */
  pressed(): void {
    this._presses++;
    this._lastPress = this._scene.time.now;
  }

  /** The mouse scheme saw a click (a button let go without moving). */
  clicked(): void {
    this._clicks++;
  }

  /** The mouse scheme saw a hold repeat. */
  held(): void {
    this._holds++;
  }

  /** Called every frame by the scheme with the cursor's stage point (null: off the stage). */
  update(): void {
    const now = this._scene.time.now;
    const at = this._h.stagePoint();
    const playing = this._h.playing();
    const hidden = typeof document !== 'undefined' && document.hidden;
    if (
      at &&
      DEMO_SHOT_ON &&
      demoDue({
        done: demoDone,
        ownShots: this._h.ownShots(),
        sinceMoveMs: this._movedAt < 0 ? -1 : now - this._movedAt,
        playing,
        coldOpen: this._h.coldOpen(),
        atStage: true,
        hidden,
      })
    ) {
      demoDone = true;
      this._lastPress = now;
      this._h.demo(at);
    }
    // Point, click, hit: one lesson only, the click (the clicking hand's while it runs).
    const clicking = deskClicking();
    if (!clicking && !this._holdShown && holdHintDue(this._clicks, this._holds, this._holdShown)) {
      this._holdShown = true;
      this._holdUntil = now + HOLD_HINT_MS;
    }
    const holding = now < this._holdUntil;
    const show = !!at && !deskHandShowing() && !(clicking && deskOwnsHints()) && (holding || (this._movedAt >= 0 && hintDue(now - this._lastPress, this._presses, playing)));
    this._img.setVisible(show);
    if (!show || !at) return;
    const beat = 0.5 + 0.5 * Math.sin(now / 160);
    const down = holding || beat > 0.6;
    this._img.setTexture(down ? MOUSE_HINT_ART.down : MOUSE_HINT_ART.up);
    this._img.setPosition(at.x + OFFSET.x, at.y + OFFSET.y);
    this._img.setScale(holding ? 1.1 : 0.95 + 0.15 * beat);
  }

  destroy(): void {
    this._scene.input.off('pointermove', this._onMove);
    this._scene.input.off('pointerdown', this._onDown);
    this._scene.input.keyboard?.off('keydown-SPACE', this._onSpace);
    this._scene.events.off(DESK_ASSIST, this._onAssist);
    this._img.destroy();
  }
}

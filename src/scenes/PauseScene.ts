/**
 * Overlay on pause — Resume, Quit (CLAUDE.md §7.2, story 6.6). Launched
 * on top of a genuinely-paused GameScene (`this.scene.pause()`, not a
 * manual flag — see GameScene.ts's `_pauseGame()`). No "Settings" entry:
 * there's a volume toggle's worth of settings and nothing else yet —
 * building a whole menu item for one on/off switch would be exactly the
 * kind of UI sprawl CLAUDE.md §6.1 warns against. Add it back once
 * there's more than that to configure.
 */

import Phaser from 'phaser';

import { audioBus } from '../audio/AudioBus';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import * as poki from '../poki';
import { drySpellActive } from '../systems/testSave';
import { createButton } from '../ui/Button';
import { createPanel } from '../ui/Panel';
import { COLOUR } from '../utils/colour';
import { menuMusic, MENU_LEVELS } from '../audio/MenuMusic';
import { DURATION } from '../utils/tween';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../utils/view';

const DIM_ALPHA = 0.7;
/** A tap on the dim resumes only this long after the screen opened, so the tap that paused does not also resume. */
const TAP_RESUME_DELAY_MS = 400;

/**
 * Layout. One card in the middle of the dimmed game: the ribbon names the
 * state, RESUME is the one large action, and QUIT sits below it, smaller.
 */
const CENTRE_X = GAME_WIDTH / 2;
const CENTRE_Y = GAME_HEIGHT / 2;
const PANEL_WIDTH = 460;
const PANEL_HEIGHT = 330;
/** The card when resume is the only button. */
const PANEL_HEIGHT_ALONE = 220;
const RESUME_Y = CENTRE_Y - 44;
const QUIT_Y = CENTRE_Y + 66;
const BUTTON_MIN_WIDTH = 320;

export class PauseScene extends Phaser.Scene {
  /** False when paused during the count-in, before gameplay has started: resuming must not announce it. */
  private _gameplayLive = true;
  /** The scene this paused: GameScene for a gig, ShowScene for a show. */
  private _resumeKey = 'GameScene';
  /** False for a new player in the Concert: no way out to the menus until a first place is restored (Poki research S4). */
  private _menus = true;

  constructor() {
    super('PauseScene');
  }

  init(data: { gameplayLive?: boolean; sceneKey?: string; menus?: boolean }): void {
    this._menus = data.menus ?? true;
    this._gameplayLive = data.gameplayLive ?? true;
    this._resumeKey = data.sceneKey ?? 'GameScene';
  }

  create(): void {
    // The show's band is stopped and the master faded; the travelling theme plays quietly under the pause screen.
    audioBus.fadeIn(DURATION.stateChange);
    menuMusic.ensure(MENU_LEVELS.pause);
    this._listenForEscape();
    const dim = this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
      .setOrigin(0);
    // A tap on the dimmed game carries on playing, so an accidental pause is one tap
    // from over; the buttons sit above it and take their own touches. The tap that paused is let pass.
    this.time.delayedCall(TAP_RESUME_DELAY_MS, () => {
      dim.setInteractive();
      dim.on('pointerup', () => this._resume());
    });
    createPanel(this, {
      x: CENTRE_X,
      y: CENTRE_Y,
      width: PANEL_WIDTH,
      height: this._menus ? PANEL_HEIGHT : PANEL_HEIGHT_ALONE,
    });

    createButton(this, {
      x: CENTRE_X,
      y: this._menus ? RESUME_Y : CENTRE_Y,
      label: '',
      icon: 'play',
      variant: 'primary',
      size: 'lg',
      minWidth: BUTTON_MIN_WIDTH,
      onClick: () => this._resume(),
    });

    if (!this._menus) return;
    createButton(this, {
      x: CENTRE_X,
      y: QUIT_Y,
      label: '',
      icon: 'home',
      variant: 'secondary',
      size: 'md',
      minWidth: BUTTON_MIN_WIDTH,
      onClick: () => this._quit(),
    });
  }

  /** ESC resumes as well as pausing (Poki: "implement ESC or spacebar for pause/resume"); on release, so a held key cannot repeat it. */
  private _listenForEscape(): void {
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('up', () => this._resume());
  }

  private _resume(): void {
    this.scene.resume(this._resumeKey);
    menuMusic.release(DURATION.stateChange);
    audioBus.fadeIn(DURATION.stateChange);
    audioOrchestra.start();
    if (this._gameplayLive) poki.gameplayStart();
    this.scene.stop();
  }

  private _quit(): void {
    this.scene.stop(this._resumeKey);
    this.scene.stop('HUDScene');
    this.scene.start(drySpellActive() ? 'MapScene' : 'HomeScene');
  }
}

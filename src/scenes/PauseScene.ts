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
import { takePauseCause, type PauseCause } from '../systems/pauseCause';
import { drySpellActive } from '../systems/testSave';
import { createButton } from '../ui/Button';
import { frostBehind } from '../ui/glass/frost';
import { PLATE } from '../ui/glass/glass.data';
import { glassOn } from '../ui/glass/glassOn';
import { bakePlate } from '../ui/glass/glassPaint';
import { createPanel } from '../ui/Panel';
import { addBaked, bakeGraphics } from '../utils/bake';
import { COLOUR } from '../utils/colour';
import { menuMusic, MENU_LEVELS } from '../audio/MenuMusic';
import { DURATION } from '../utils/tween';
import {
  AWAY_AUTO_RESUME_MS,
  AWAY_RECHECK_MS,
  CLICK_RESUME_DELAY_MS,
  awayAutoResumes,
  clickResumes,
  focusResumes,
  reenterResumes,
} from './pauseResumeRules';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../utils/view';
import { addBandButton } from './carnival/band/bandPauseButton';
import { showBand } from './carnival/band/openBand';
import { addMuteButton, pauseMuteOn } from './carnival/hudtruth/MuteButton';

const DIM_ALPHA = 0.7;
/** Glass lets more of the held world show round the card. */
const DIM_ALPHA_GLASS = 0.42;

/**
 * Layout. One card in the middle of the dimmed game: a round badge with two bars (paused, said
 * with no words), one giant green resume triangle, and QUIT below it, smaller. Esc, Space, a
 * click or tap on the dim, the pointer coming back, or the window regaining focus all resume.
 */
const CENTRE_X = GAME_WIDTH / 2;
const CENTRE_Y = GAME_HEIGHT / 2;
const PANEL_WIDTH = 460;
const PANEL_HEIGHT = 470;
/**
 * The card when resume is the only button (the Carnival): wider, with the resume button drawn half
 * as big again and swelling, because a desktop player in Poki's small frame met only a small
 * triangle and sat on it (playtest, 2026-12-23). A press anywhere, or any key, resumes too.
 */
const PANEL_HEIGHT_ALONE = 470;
const PANEL_WIDTH_ALONE = 560;
const RESUME_SCALE_ALONE = 1.55;
const RESUME_PULSE = { scale: 1.08, ms: 520 } as const;
const BADGE_RADIUS = 52;
const BADGE_KEY = 'pause-badge';
const BADGE_BAR = { width: 17, height: 52, gap: 13 } as const;
const BADGE_DY = { menus: -150, alone: -140 } as const;
const RESUME_DY = { menus: 4, alone: 60 } as const;
const QUIT_DY = 150;
const BUTTON_MIN_WIDTH = 320;
/** The Band button's centre sits this far in from the card's right edge. */
const BAND_BUTTON_INSET = 84;

export class PauseScene extends Phaser.Scene {
  /** False when paused during the count-in, before gameplay has started: resuming must not announce it. */
  private _gameplayLive = true;
  /** The scene this paused: GameScene for a gig, ShowScene for a show. */
  private _resumeKey = 'GameScene';
  /** False for a new player in the Concert: no way out to the menus until a first place is restored (Poki research S4). */
  private _menus = true;
  private _cause: PauseCause = 'player';
  private _resumed = false;
  private _leftDuringPause = false;
  private _openedAt = 0;
  /** The Carnival's card offers the Band screen; while it is open nothing here resumes. */
  private _band = false;
  private _bandOpen = false;

  constructor() {
    super('PauseScene');
  }

  init(data: { gameplayLive?: boolean; sceneKey?: string; menus?: boolean; band?: boolean }): void {
    this._menus = data.menus ?? true;
    this._band = data.band ?? false;
    this._bandOpen = false;
    this._gameplayLive = data.gameplayLive ?? true;
    this._resumeKey = data.sceneKey ?? 'GameScene';
    this._cause = takePauseCause();
    this._resumed = false;
    this._leftDuringPause = false;
  }

  create(): void {
    // The show's band is stopped and the master faded; the travelling theme plays quietly under the pause screen.
    audioBus.fadeIn(DURATION.stateChange);
    menuMusic.ensure(MENU_LEVELS.pause);
    this._openedAt = this.time.now;
    this._listenForResume();
    const dim = this.add
      .rectangle(
        COVER_LEFT,
        COVER_TOP,
        COVER_WIDTH,
        COVER_HEIGHT,
        COLOUR.ink,
        glassOn() ? DIM_ALPHA_GLASS : DIM_ALPHA,
      )
      .setOrigin(0)
      .setInteractive();
    // A click or tap on the dimmed game carries on playing, so an accidental pause is one press
    // from over; the buttons sit above it and take their own touches. The press that paused is let pass.
    dim.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (clickResumes(this.time.now - this._openedAt, pointer.wasTouch)) this._resume();
    });
    // Coming back from a hidden tab: the first touch anywhere carries on (no card to find and press).
    if (this._cause === 'away') dim.on('pointerdown', () => this._resume());
    const key = this._menus ? 'menus' : 'alone';
    const width = this._menus ? PANEL_WIDTH : PANEL_WIDTH_ALONE;
    const height = this._menus ? PANEL_HEIGHT : PANEL_HEIGHT_ALONE;
    if (glassOn()) {
      const frost = frostBehind(CENTRE_X, CENTRE_Y);
      const plate = bakePlate(this, 'card', width, height, PLATE.cardRadius, frost);
      addBaked(this, plate).setPosition(CENTRE_X, CENTRE_Y);
      // A frosted card is of this one pause: its picture goes with it.
      if (frost) this.events.once('shutdown', () => this.textures.remove(plate));
    } else createPanel(this, { x: CENTRE_X, y: CENTRE_Y, width, height });
    this._addBadge(CENTRE_Y + BADGE_DY[key]);

    const resume = createButton(this, {
      x: CENTRE_X,
      y: CENTRE_Y + RESUME_DY[key],
      label: '',
      icon: 'play',
      variant: 'primary',
      size: 'xl',
      minWidth: BUTTON_MIN_WIDTH,
      onClick: () => this._resume(),
    });

    if (!this._menus) {
      resume.setScale(RESUME_SCALE_ALONE);
      this.tweens.add({
        targets: resume,
        scale: RESUME_SCALE_ALONE * RESUME_PULSE.scale,
        duration: RESUME_PULSE.ms,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
      if (this._band) {
        const x = CENTRE_X + PANEL_WIDTH_ALONE / 2 - BAND_BUTTON_INSET;
        addBandButton(this, x, CENTRE_Y + BADGE_DY.alone, () => this._openBand());
      }
      if (pauseMuteOn()) {
        const x = CENTRE_X - PANEL_WIDTH_ALONE / 2 + BAND_BUTTON_INSET;
        addMuteButton(this, x, CENTRE_Y + BADGE_DY.alone);
      }
      // Any key carries on (on release, so the key that paused cannot also resume).
      this.input.keyboard?.on('keyup', () => {
        if (this.time.now - this._openedAt >= CLICK_RESUME_DELAY_MS.mouse) this._resume();
      });
      return;
    }
    createButton(this, {
      x: CENTRE_X,
      y: CENTRE_Y + QUIT_DY,
      label: '',
      icon: 'home',
      variant: 'secondary',
      size: 'md',
      minWidth: BUTTON_MIN_WIDTH,
      onClick: () => this._quit(),
    });
  }

  /** The paused pictogram: two bars in a round Cloud badge with an Ink rim. */
  private _addBadge(y: number): void {
    bakeGraphics(this, BADGE_KEY, BADGE_RADIUS + 6, (g) => {
      if (!glassOn()) {
        g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BADGE_RADIUS + 5);
        g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, BADGE_RADIUS);
      }
      // On glass the two bars stand alone: a disc there would read as a third button.
      g.fillStyle(glassOn() ? COLOUR.cloud : COLOUR.ink, 1);
      const x = BADGE_BAR.gap / 2;
      g.fillRoundedRect(
        -x - BADGE_BAR.width,
        -BADGE_BAR.height / 2,
        BADGE_BAR.width,
        BADGE_BAR.height,
        6,
      );
      g.fillRoundedRect(x, -BADGE_BAR.height / 2, BADGE_BAR.width, BADGE_BAR.height, 6);
    });
    addBaked(this, BADGE_KEY).setPosition(CENTRE_X, y);
  }

  /** Esc and Space resume on release (a held key cannot repeat it); the pointer and the window do too (pauseResumeRules.ts). */
  private _listenForResume(): void {
    const Keys = Phaser.Input.Keyboard.KeyCodes;
    const kb = this.input.keyboard;
    kb?.addKey(Keys.ESC).on('up', () => this._resume());
    kb?.addKey(Keys.SPACE).on('up', () => this._resume());
    this.input.on(Phaser.Input.Events.GAME_OUT, () => {
      this._leftDuringPause = true;
    });
    this.input.on(Phaser.Input.Events.GAME_OVER, () => {
      if (reenterResumes(this._cause, this._leftDuringPause)) this._resume();
    });
    const back = (): void => {
      if (focusResumes(this._cause) && !document.hidden) this._resume();
    };
    window.addEventListener('focus', back);
    document.addEventListener('visibilitychange', back);
    // The window may already be back before this screen is up (a quick look away).
    this.time.delayedCall(AWAY_RECHECK_MS, () => {
      if (focusResumes(this._cause) && document.hasFocus() && !document.hidden) this._resume();
    });
    // An accidental (away) pause never waits for a press: one second after the page is visible it carries on.
    let visibleSince = document.hidden ? -1 : this.time.now;
    const vis = (): void => {
      visibleSince = document.hidden ? -1 : this.time.now;
    };
    document.addEventListener('visibilitychange', vis);
    const auto = this.time.addEvent({
      delay: AWAY_AUTO_RESUME_MS / 4,
      loop: true,
      callback: () => {
        if (visibleSince >= 0 && awayAutoResumes(this._cause, this.time.now - visibleSince))
          this._resume();
      },
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      auto.remove();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('focus', back);
      document.removeEventListener('visibilitychange', back);
    });
  }

  /** The Band screen over this card; when it closes (and its last press has passed) the card answers again. */
  private _openBand(): void {
    if (this._bandOpen) return;
    this._bandOpen = showBand(this, undefined, () => {
      this.time.delayedCall(CLICK_RESUME_DELAY_MS.mouse, () => {
        this._bandOpen = false;
        this.input.enabled = true;
        this._openedAt = this.time.now;
      });
    });
    if (this._bandOpen) this.input.enabled = false;
  }

  private _resume(): void {
    // One resume, however many inputs arrive together: gameplayStart must not fire twice.
    if (this._resumed || this._bandOpen) return;
    this._resumed = true;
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

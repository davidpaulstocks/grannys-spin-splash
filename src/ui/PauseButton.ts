/**
 * A visible pause control for touch devices (2026-09-12, direct user
 * request). CLAUDE.md §6.3 specs pause as a two-finger tap and §6.1 rule 5
 * says "no menus during play" — but a two-finger tap is an invisible
 * gesture, and the audience is seven-year-olds who will never discover it.
 * Desktop players have ESC and the on-splash controls legend; touch players
 * had nothing, so this fills a gap that only exists on touch rather than
 * adding UI everywhere. The gesture still works; this is a second door to
 * the same room.
 *
 * Deliberately NOT styled like the move buttons. Those are saturated Mint
 * Green gameplay controls; this is system UI, so it borrows the Cloud/Ink
 * language of the score and timer pills it sits beside — which also keeps
 * it from competing with the spinner wall (§5.7) and stops a child reading
 * it as a third movement control.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import type { InputManager } from '../systems/InputManager';
import { notePauseCause } from '../systems/pauseCause';
import { usesTouchControls } from './touchControls';
import {
  PAUSE_ALPHA,
  PAUSE_DRAW_SIZE,
  PAUSE_HIT_SIZE,
  PAUSE_HOLD_MS,
  pausePoint,
} from '../scenes/game/gigLayout';
import { isDeliberatePause } from './pauseRules';

/**
 * The drawn button is 58 logical px (60% of the old 96) and faint; its tap zone is
 * PAUSE_HIT_SIZE (96), which stays at or above the 44pt/48dp minimum everywhere it can be
 * tapped: 48 CSS px at Poki's smallest canonical size (640x360, scale 0.5).
 */
const BUTTON_SIZE = PAUSE_DRAW_SIZE;
/** Above the spinner wall and every transient overlay, so the corner is always tappable. */
const DEPTH = 400;
const PRESSED_SCALE = 0.92;

/** Matches MobileMoveButtons: the painted art fills 244px of each 256px PNG. */
const SPRITE_CANVAS_PX = 256;
const SPRITE_ART_BOX_PX = 244;
const SPRITE_DISPLAY_SIZE = (BUTTON_SIZE * SPRITE_CANVAS_PX) / SPRITE_ART_BOX_PX;

/**
 * Adds the pause button to the top-right corner, calling `onPause` on
 * release. It is always built and shows only while touch controls are wanted
 * (`usesTouchControls`: a handheld device, an upright phone frame, or a finger
 * in use right now), so it comes and goes with how the game is being played.
 */
export function createPauseButton(
  scene: Phaser.Scene,
  input: InputManager,
  onPause: () => void,
): void {
  const { x, y } = pausePoint();

  const image = scene.add
    .image(x, y, SPRITE_KEYS.pauseButton)
    .setDisplaySize(SPRITE_DISPLAY_SIZE, SPRITE_DISPLAY_SIZE)
    .setAlpha(PAUSE_ALPHA)
    .setDepth(DEPTH);
  // Captured after setDisplaySize so press/release are absolute scales —
  // multiplying the *current* scale would compound on a repeated pointerdown.
  const baseScale = image.scaleX;

  const zone = scene.add
    .zone(x, y, PAUSE_HIT_SIZE, PAUSE_HIT_SIZE)
    .setDepth(DEPTH)
    .setInteractive({ useHandCursor: true });

  // Pause only when the same finger went down on the button and came up on it: a drag that ends
  // over the corner (a thumb chasing the top instrument) must never pause (iPhone, 2026-12-19).
  let downId = -1;
  let downAt = 0;
  zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    downId = pointer.id;
    downAt = scene.time.now;
    // Without this the same tap also fires the water cannon, since
    // InputManager listens scene-wide for every pointer (see its own
    // comment, and MobileMoveButtons for the same claim on the move keys).
    input.claimPointer(pointer.id);
    image.setScale(baseScale * PRESSED_SCALE);
  });

  const release = (pointer: Phaser.Input.Pointer): void => {
    input.releasePointer(pointer.id);
    image.setScale(baseScale);
  };

  zone.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    // Unlike the move buttons, this releases its own claim rather than
    // leaving it to InputManager's scene-wide pointerup: pausing stops that
    // scene's input plugin, so the scene-wide handler may never run for this
    // event and the id would stay excluded for the rest of the round —
    // permanently deadening whichever finger happened to tap pause.
    const deliberate = isDeliberatePause(
      downId === pointer.id,
      scene.time.now - downAt,
      PAUSE_HOLD_MS,
    );
    downId = -1;
    release(pointer);
    if (!deliberate) return;
    notePauseCause('player');
    onPause();
  });
  zone.on('pointerout', (pointer: Phaser.Input.Pointer) => {
    downId = -1;
    release(pointer);
  });

  let shown = true;
  const follow = (): void => {
    const wanted = usesTouchControls(scene.sys.game, input.isTouchAim());
    if (wanted === shown) return;
    shown = wanted;
    image.setVisible(wanted);
    if (wanted) zone.setInteractive({ useHandCursor: true });
    else zone.disableInteractive();
  };
  follow();
  scene.events.on(Phaser.Scenes.Events.UPDATE, follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, follow),
  );
}

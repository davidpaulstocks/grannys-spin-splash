/**
 * A painted picture worn by a whole spinner in place of its drawn blades, turning as the blades
 * would. Today only the Golden Spinner has one: the owner found the drawn one "looks a bit crap"
 * beside the painted visitors, and painted a golden record for it (2026-11-30).
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import type { SpinnerDef } from './spinner.types';

/** The picture is this many times the spinner's radius across: a little larger than its hit ring, so it reads as a prize. */
const GOLDEN_PICTURE_DIAMETER = 3.2;

/**
 * If `def` has a painted picture that is loaded, adds it to `spinner` just above `blades` (which it
 * hides) and returns it; the spinner turns it each frame. Null when there is none: the blades stay.
 */
export function mountSpinnerPicture(
  scene: Phaser.Scene,
  spinner: Phaser.GameObjects.Container,
  def: SpinnerDef,
  blades: Phaser.GameObjects.Graphics,
): Phaser.GameObjects.Image | null {
  if (def.style !== 'golden' || !scene.textures.exists(SPRITE_KEYS.goldenSpinner)) return null;
  const picture = scene.add.image(0, 0, SPRITE_KEYS.goldenSpinner);
  picture.setScale((def.r * GOLDEN_PICTURE_DIAMETER) / Math.max(picture.width, picture.height));
  spinner.addAt(picture, spinner.getIndex(blades) + 1);
  blades.setVisible(false);
  return picture;
}

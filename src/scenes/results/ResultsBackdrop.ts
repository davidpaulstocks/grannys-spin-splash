/** The results screen's backdrop: the venue's own art, softened, with Granny on the left. */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { drawWorldBackground } from '../../entities/world/worldBackgrounds';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { GRANNY_HEIGHT, GRANNY_X, GRANNY_Y, type ResultsFrame } from './resultsLayout';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../utils/view';

const BACKDROP_DIM_ALPHA = 0.5;
const BOUNCE_PX = 14;
const BOUNCE_MS = 420;

/** The gig happened somewhere, and it still looks like there. Granny bounces only when the gig passed. Returns her picture, if she has one. */
export function buildResultsBackdrop(
  scene: Phaser.Scene,
  worldId: string,
  grannyId: string,
  passed: boolean,
  frame: ResultsFrame | null = null,
): Phaser.GameObjects.Image | null {
  // Upright, the camera shows the design smaller and centred lower (`frame`): the backdrop and the
  // wash over it follow, so they still cover the screen.
  drawWorldBackground(
    scene,
    worldId,
    frame ? { centreY: frame.centreY, zoom: frame.zoom } : undefined,
  );
  const wash = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud, BACKDROP_DIM_ALPHA)
    .setOrigin(0);
  if (frame)
    wash
      .setPosition(frame.left, frame.top)
      .setSize(frame.right - frame.left, frame.bottom - frame.top);
  const at = frame ? frame.granny : { x: GRANNY_X, y: GRANNY_Y, height: GRANNY_HEIGHT };

  const key = SPRITE_KEYS.grannyPose(grannyId, 'front');
  if (!scene.textures.exists(key)) return null;
  const granny = scene.add.image(at.x, at.y, key);
  granny.setScale(at.height / granny.height);
  if (!passed) return granny;
  scene.tweens.add({
    targets: granny,
    y: at.y - BOUNCE_PX,
    duration: BOUNCE_MS,
    ease: EASE.standardOut,
    yoyo: true,
    repeat: -1,
  });
  return granny;
}

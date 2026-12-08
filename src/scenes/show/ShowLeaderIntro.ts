/**
 * Meeting the bandleader: the first time a place is restored, its leader's picture swells in large
 * over the dimmed show with a NEW flag and its name, for about a second and a half, then the end
 * card goes on as it always has (nothing here waits for a tap).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { stageFor } from '../game/BigMessageStage';
import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { addBaked, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { widthAtHeight } from '../../utils/onDemandArt';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';

/** The picture's height, the intro's length and its fade out, ms and px. */
const PICTURE_HEIGHT = 320;
/** The picture starts this share of its size and swells to full. */
const START_SCALE = 0.4;
const CENTRE_RISE = 20;
export const LEADER_INTRO_MS = 1500;
const FADE_IN_MS = 280;
const FADE_OUT_MS = 220;
const DIM_ALPHA = 0.72;
const DEPTH = 520;
const FLAG = { width: 120, height: 48, outline: 4 } as const;
const FLAG_KEY = 'show-leader-new-flag';
const NAME_GAP = 26;
const FLAG_OVERLAP = 30;

/** What the introduction needs. */
export interface LeaderIntroConfig {
  readonly scene: Phaser.Scene;
  readonly worldId: string;
  /** The introduction is over (its pictures are already gone). */
  readonly onDone: () => void;
}

/** Plays the introduction. Returns what to destroy if the scene leaves first. */
export function introduceLeader(c: LeaderIntroConfig): Phaser.GameObjects.GameObject[] {
  const { scene } = c;
  const def = bandleaderFor(c.worldId);
  if (!def || !scene.textures.exists(def.spriteKey)) {
    scene.time.delayedCall(0, c.onDone);
    return [];
  }
  bakeGraphicsRect(scene, FLAG_KEY, FLAG.width / 2, FLAG.height / 2, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-FLAG.width / 2, -FLAG.height / 2, FLAG.width, FLAG.height, 14);
    g.fillStyle(COLOUR.heatOrange, 1);
    g.fillRoundedRect(
      -FLAG.width / 2 + FLAG.outline,
      -FLAG.height / 2 + FLAG.outline,
      FLAG.width - FLAG.outline * 2,
      FLAG.height - FLAG.outline * 2,
      11,
    );
  });
  // The Big Finish's verdict is cleared from the stage: the bandleader is the moment now.
  stageFor(scene).reset();
  const cx = view.centreX;
  const cy = view.centreY - CENTRE_RISE;
  const dim = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
    .setOrigin(0)
    .setDepth(DEPTH);
  const width = widthAtHeight(scene, def.spriteKey, PICTURE_HEIGHT);
  const picture = scene.add
    .image(cx, cy, def.spriteKey)
    .setDisplaySize(width, PICTURE_HEIGHT)
    .setDepth(DEPTH + 1);
  const flag = addBaked(scene, FLAG_KEY)
    .setPosition(cx - width / 2 + FLAG_OVERLAP, cy - PICTURE_HEIGHT / 2 + FLAG_OVERLAP)
    .setDepth(DEPTH + 2)
    .setAngle(-12);
  const flagText = scene.add
    .text(flag.x, flag.y, 'NEW', textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setAngle(-12)
    .setDepth(DEPTH + 3);
  const name = scene.add
    .text(
      cx,
      cy + PICTURE_HEIGHT / 2 + NAME_GAP,
      def.name,
      textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setDepth(DEPTH + 2);
  const parts = [dim, picture, flag, flagText, name];
  const swell = [picture, flag, flagText, name];
  dim.setAlpha(0);
  for (const part of swell) part.setAlpha(0);
  scene.tweens.add({ targets: dim, alpha: DIM_ALPHA, duration: FADE_IN_MS });
  picture.setScale(picture.scaleX * START_SCALE, picture.scaleY * START_SCALE);
  scene.tweens.add({
    targets: picture,
    scaleX: width / picture.width,
    scaleY: PICTURE_HEIGHT / picture.height,
    duration: FADE_IN_MS * 1.4,
    ease: EASE.bouncy,
  });
  scene.tweens.add({ targets: swell, alpha: 1, duration: FADE_IN_MS });
  audioOrchestra.accent('golden');
  scene.time.delayedCall(LEADER_INTRO_MS - FADE_OUT_MS, () => {
    scene.tweens.add({ targets: [...swell, dim], alpha: 0, duration: FADE_OUT_MS });
  });
  scene.time.delayedCall(LEADER_INTRO_MS, () => {
    for (const part of parts) part.destroy();
    c.onDone();
  });
  return parts;
}

/** Where the bandleader's leap ends: the introduction's picture as it begins (feet on its bottom edge, its starting height). */
export function introLanding(): {
  readonly feet: { x: number; y: number };
  readonly height: number;
} {
  const height = PICTURE_HEIGHT * START_SCALE;
  return { feet: { x: view.centreX, y: view.centreY - CENTRE_RISE + height / 2 }, height };
}

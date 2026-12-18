/**
 * A musician has been bought and must feel like a win: a white flash, gold and section-coloured
 * shockwave rings, a burst of sparks and coins, the newcomer popping in with an overshoot, a nudge
 * of the camera, the band's own "new musician" accent, an icon-only "+1" cue and a dip of the coin
 * counter. Pieces come from the one capped impact pool; a phone gets half as many.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import type { InstrumentFamily } from '../../audio/orchestra/families';
import type { InstrumentIconId } from '../../audio/orchestra/icons';
import { LOW_POWER } from '../../config';
import type { Spinner } from '../../entities/spinner/Spinner';
import { impactPoolFor } from '../../entities/waterParticle/impactPool';
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import type { ConcertKit } from './concertKit.types';
import { seatIcon } from './seatPicture';
import { SECTION_SPARK, SEAT_CELEBRATION as C } from './seatCelebration.data';
import { burstAngles, burstCounts } from './seatCelebrationRules';

const PLUS_KEY = 'seat-cue-plus';
const PLUS_PAD = 3;

/** Plays the whole celebration at `newcomer`, the musician just seated at wall seat `seat`. */
export function celebrateSeat(kit: ConcertKit, newcomer: Spinner, seat: number): void {
  const scene = kit.scene;
  const r = newcomer.def.r * newcomer.scaleX;
  const { x, y } = newcomer;
  const family: InstrumentFamily = newcomer.def.family ?? 'strings';
  const spark = SECTION_SPARK[family];
  const pool = impactPoolFor(scene);

  pool.play({
    kind: 'celebration',
    shape: 'circle',
    size: r * C.flashRadii,
    x,
    y,
    colour: COLOUR.cloud,
    alpha: 0.9,
    depth: C.depth,
    to: { scale: C.flashGrow },
    duration: C.flashMs,
    ease: 'Quad.easeOut',
  });
  for (const [colour, grow, stroke] of [
    [COLOUR.sunnyGold, C.ringGrow, C.ringStroke],
    [spark, C.ringGrow * 0.7, C.ringStroke * 0.6],
  ] as const) {
    pool.play({
      kind: 'celebration',
      shape: 'ring',
      size: r,
      thickness: stroke,
      x,
      y,
      colour,
      alpha: 1,
      depth: C.depth,
      to: { scale: grow },
      duration: C.ringMs,
      ease: 'Cubic.easeOut',
    });
  }
  const counts = burstCounts(LOW_POWER);
  const reach = r * C.reachRadii;
  const throwPiece = (angle: number, coin: boolean): void => {
    pool.play({
      kind: 'celebration',
      shape: coin ? 'circle' : 'star',
      size: coin ? r * 0.12 : r * 0.2,
      x,
      y,
      colour: coin ? COLOUR.sunnyGold : spark,
      alpha: 1,
      depth: C.depth,
      to: { x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach + (coin ? r * 0.6 : 0) },
      duration: C.flyMs,
      ease: coin ? 'Quad.easeOut' : 'Cubic.easeOut',
    });
  };
  burstAngles(counts.sparks).forEach((a) => throwPiece(a, false));
  burstAngles(counts.coins, Math.PI / counts.coins).forEach((a) => throwPiece(a, true));

  newcomer.popScale = C.popFrom;
  scene.tweens.add({
    targets: newcomer,
    popScale: 1,
    duration: C.popMs,
    ease: 'Back.easeOut',
    easeParams: [2.2],
  });
  if (!LOW_POWER) scene.cameras.main.shake(C.shakeMs, C.shakeStrength);
  audioOrchestra.accent('full');
  cue(scene, x, y - r, r, seatIcon(kit.wall.world.id, seat));
  dipCounter(scene, kit.counter);
}

/** The "+1 musician" cue, with no words: the instrument's picture and a gold plus badge, rising and fading. */
function cue(
  scene: Phaser.Scene,
  x: number,
  y: number,
  r: number,
  icon: InstrumentIconId | undefined,
): void {
  const parts: Phaser.GameObjects.Image[] = [];
  const key = icon ? SPRITE_KEYS.instrumentIcon(icon) : '';
  if (key && scene.textures.exists(key)) {
    const picture = scene.add.image(x, y, key).setDepth(C.depth + 1);
    picture.setScale(C.cuePicturePx / Math.max(picture.width, picture.height));
    parts.push(picture);
  }
  bakeGraphics(scene, PLUS_KEY, C.cuePlusPx + PLUS_PAD, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, C.cuePlusPx);
    g.lineStyle(4, COLOUR.ink, 1).strokeCircle(0, 0, C.cuePlusPx);
    g.lineStyle(C.cuePlusPx * 0.3, COLOUR.ink, 1);
    g.lineBetween(-C.cuePlusPx * 0.5, 0, C.cuePlusPx * 0.5, 0);
    g.lineBetween(0, -C.cuePlusPx * 0.5, 0, C.cuePlusPx * 0.5);
  });
  parts.push(
    addBaked(scene, PLUS_KEY)
      .setPosition(x + C.cuePicturePx * 0.45, y - C.cuePicturePx * 0.35)
      .setDepth(C.depth + 2),
  );
  scene.tweens.add({
    targets: parts,
    y: `-=${r * C.cueRiseRadii}`,
    alpha: 0,
    duration: C.cueMs,
    ease: 'Quad.easeOut',
    onComplete: () => parts.forEach((p) => p.destroy()),
  });
}

/** The coin counter dips and springs back as the price leaves it. */
function dipCounter(scene: Phaser.Scene, counter: Phaser.GameObjects.Text): void {
  scene.tweens.add({
    targets: counter,
    scale: counter.scale * C.counterDip,
    duration: C.counterDipMs,
    yoyo: true,
    ease: 'Quad.easeOut',
  });
}

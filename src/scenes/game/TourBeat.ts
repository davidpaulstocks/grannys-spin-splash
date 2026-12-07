/**
 * The tour beat (2026-12-07): progress between gigs, in one glance. The owner: "you kind of see
 * yourself on a progress bar that moves in increments, and every gig you see you've moved up
 * slightly... that might be the best way to reveal the new worlds, and then some kind of
 * dramatic world reveal."
 *
 * As the next gig opens, a strip of stepping stones lies across the wall: one stone a star, from
 * the last world opened to the next one, whose picture waits at the end. Granny hops forward one
 * stone for every star just won. When she reaches the picture it swells to fill the screen, the
 * world's name lands, and it clears to show the world she is now standing in. It never waits for
 * a tap: removing the pause between gigs was the biggest gain the playtests showed, so the whole
 * beat is about a second and a half (`tourBeatMs`).
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { LOW_POWER } from '../../config';
import { WORLD_DEFS } from '../../entities/world/world.data';
import { drawStarIcon } from '../../ui/icons';
import { addWorldThumb } from '../../ui/worldThumb';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { hopMs, TOUR_BEAT, type TourSpan } from './prizeRules';

const STRIP = { maxWidth: 900, margin: 20, height: 140, radius: 30, outline: 5, at: 0.34 } as const;
const PATH = { left: 70, right: 170, thickness: 8, y: 26 } as const;
const STONE = { radius: 17, outline: 4, star: 9, pop: 1.5, popMs: 200 } as const;
const STONE_KEYS = { off: 'tour_stone_off', on: 'tour_stone_on' } as const;
const STONE_OFF = 0xd8d4c6;
const PRIZE = { width: 124, height: 80, radius: 16, outline: 5, fromRight: 86 } as const;
const MARKER = { height: 92, lift: 12, hop: 30 } as const;
const REVEAL = { growMs: 420, holdMs: 520, fadeMs: 310, nameAt: 0.4 } as const;
const FLASH = { ms: 220, red: 255, green: 250, blue: 235 } as const;
const OUT_MS = 220;
const DROP_IN = 36;
const DEPTH = 480;

function bakeStones(scene: Phaser.Scene): void {
  const stone = (fill: number, star: number) => (g: Phaser.GameObjects.Graphics) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, STONE.radius + STONE.outline);
    g.fillStyle(fill, 1);
    g.fillCircle(0, 0, STONE.radius);
    drawStarIcon(g, STONE.star, star);
  };
  const size = STONE.radius + STONE.outline + 1;
  bakeGraphics(scene, STONE_KEYS.off, size, stone(COLOUR.cloud, STONE_OFF));
  bakeGraphics(scene, STONE_KEYS.on, size, stone(COLOUR.sunnyGold, COLOUR.cloud));
}

/** Plays the beat over the wall; it clears itself. */
export function showTourBeat(scene: Phaser.Scene, span: TourSpan, grannyId: string): void {
  bakeStones(scene);
  const width = Math.min(STRIP.maxWidth, view.width - STRIP.margin * 2);
  const centre = {
    x: (view.left + view.right) / 2,
    y: view.top + (view.bottom - view.top) * STRIP.at,
  };
  const strip = scene.add
    .container(centre.x, centre.y - DROP_IN)
    .setDepth(DEPTH)
    .setAlpha(0);

  const plate = scene.add.graphics();
  plate.fillStyle(COLOUR.ink, 1);
  plate.fillRoundedRect(-width / 2, -STRIP.height / 2, width, STRIP.height, STRIP.radius);
  plate.fillStyle(COLOUR.cloud, 1);
  plate.fillRoundedRect(
    -width / 2 + STRIP.outline,
    -STRIP.height / 2 + STRIP.outline,
    width - STRIP.outline * 2,
    STRIP.height - STRIP.outline * 2,
    STRIP.radius - STRIP.outline,
  );
  const count = span.to - span.from;
  const first = -width / 2 + PATH.left;
  const last = width / 2 - PATH.right;
  const prizeX = width / 2 - PRIZE.fromRight;
  /** Where the stone for `stars` held is; the prize itself once they reach it. */
  const xAt = (stars: number): number => {
    const index = stars - span.from;
    if (index >= count) return prizeX;
    return count <= 1 ? first : first + ((last - first) * index) / (count - 1);
  };
  plate.fillStyle(COLOUR.ink, 1);
  plate.fillRect(first, PATH.y - PATH.thickness / 2, prizeX - first, PATH.thickness);
  strip.add(plate);

  const scale = Math.min(1, (last - first) / Math.max(1, count - 1) / (STONE.radius * 2 + 6));
  const stones = Array.from({ length: count }, (_, i) => {
    const stars = span.from + i;
    const stone = addBaked(scene, stars <= span.before ? STONE_KEYS.on : STONE_KEYS.off)
      .setPosition(xAt(stars), PATH.y)
      .setScale(BAKED_SCALE * scale);
    strip.add(stone);
    return stone;
  });

  const prize = scene.add.container(prizeX, 0);
  const frame = scene.add.graphics();
  frame.fillStyle(COLOUR.ink, 1);
  frame.fillRoundedRect(
    -PRIZE.width / 2,
    -PRIZE.height / 2,
    PRIZE.width,
    PRIZE.height,
    PRIZE.radius,
  );
  prize.add(frame);
  const thumb = addWorldThumb(
    scene,
    span.prizeId,
    PRIZE.width - PRIZE.outline * 2,
    PRIZE.height - PRIZE.outline * 2,
  );
  if (thumb) prize.add(thumb);
  strip.add(prize);

  const markerKey = SPRITE_KEYS.grannyPose(grannyId, 'front');
  const marker = scene.textures.exists(markerKey)
    ? scene.add.image(xAt(span.before), PATH.y - MARKER.lift, markerKey).setOrigin(0.5, 1)
    : null;
  if (marker) {
    marker.setScale(MARKER.height / marker.height);
    strip.add(marker);
  }

  scene.tweens.add({
    targets: strip,
    y: centre.y,
    alpha: 1,
    duration: TOUR_BEAT.inMs,
    ease: EASE.bouncy,
  });

  const hops = span.after - span.before;
  const each = hopMs(hops);
  for (let hop = 1; hop <= hops; hop++) {
    const stars = span.before + hop;
    scene.time.delayedCall(TOUR_BEAT.inMs + each * (hop - 1), () => {
      if (!strip.active) return;
      if (marker) {
        scene.tweens.add({
          targets: marker,
          x: xAt(stars),
          duration: each,
          ease: 'Sine.easeInOut',
        });
        scene.tweens.add({
          targets: marker,
          y: PATH.y - MARKER.lift - MARKER.hop,
          duration: each / 2,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      }
      scene.time.delayedCall(each, () => {
        const stone = stones[stars - span.from];
        if (!strip.active || !stone) return;
        stone.setTexture(STONE_KEYS.on).setScale(BAKED_SCALE * scale * STONE.pop);
        scene.tweens.add({
          targets: stone,
          scale: BAKED_SCALE * scale,
          duration: STONE.popMs,
          ease: EASE.bouncy,
        });
        audioOrchestra.accent('combo', Math.min(5, hop));
      });
    });
  }

  const hopsDone = TOUR_BEAT.inMs + each * hops;
  if (!span.opened) {
    scene.tweens.add({
      targets: strip,
      alpha: 0,
      delay: hopsDone + TOUR_BEAT.afterHopsMs,
      duration: OUT_MS,
      onComplete: () => strip.destroy(),
    });
    return;
  }
  scene.time.delayedCall(hopsDone + TOUR_BEAT.afterHopsMs / 2, () => {
    if (strip.active) revealWorld(scene, span.prizeId, strip, prize);
  });
}

/** The world's picture leaves the strip, swells over the whole screen, is named, and clears. */
function revealWorld(
  scene: Phaser.Scene,
  worldId: string,
  strip: Phaser.GameObjects.Container,
  prize: Phaser.GameObjects.Container,
): void {
  const centre = { x: (view.left + view.right) / 2, y: (view.top + view.bottom) / 2 };
  const cover = Math.max(view.width / PRIZE.width, (view.bottom - view.top) / PRIZE.height) * 1.05;
  strip.bringToTop(prize);
  audioOrchestra.accent('golden');
  audioOrchestra.accent('cheer');
  scene.tweens.add({
    targets: prize,
    x: centre.x - strip.x,
    y: centre.y - strip.y,
    scale: cover,
    duration: REVEAL.growMs,
    ease: 'Quad.easeIn',
    onComplete: () => {
      if (!LOW_POWER) scene.cameras.main.flash(FLASH.ms, FLASH.red, FLASH.green, FLASH.blue);
      const world = WORLD_DEFS.find((w) => w.id === worldId);
      const name = scene.add
        .text(
          centre.x,
          view.top + (view.bottom - view.top) * REVEAL.nameAt,
          world?.name ?? '',
          textStyle('displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
        )
        .setOrigin(0.5)
        .setDepth(DEPTH + 1)
        .setScale(0.4);
      const fit = (view.width - 48) / Math.max(1, name.width);
      scene.tweens.add({
        targets: name,
        scale: Math.min(1.4, fit),
        duration: 260,
        ease: EASE.bouncy,
      });
      scene.tweens.add({
        targets: [strip, name],
        alpha: 0,
        delay: REVEAL.holdMs,
        duration: REVEAL.fadeMs,
        onComplete: () => {
          strip.destroy();
          name.destroy();
        },
      });
    },
  });
}

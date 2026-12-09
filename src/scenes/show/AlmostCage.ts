/**
 * The cage on an "Almost!" card (owner, 2026-12-08): the place's bandleader still locked in, all
 * three padlocks on, shaking a little. Built from the same layers the show's own cage uses
 * (`cageArt`: painted or baked stand-ins), standing at (x, footY) on the card.
 */

import type Phaser from 'phaser';

import { bandleaderFor, leaderPictureKey } from '../../entities/bandleader/bandleader.data';
import { cageKeys } from './cageArt';
import {
  CAGE_ASPECT,
  PADLOCK_ASPECT,
  PADLOCK_HEIGHT_SHARE,
  creatureFeet,
  creatureFitHeight,
  padlockSpot,
} from './cageRules';
import { ACT_COUNT } from './showRules';

/** The cage leans this many degrees, this slowly, while it waits. */
const SHAKE_DEG = 3.5;
const SHAKE_MS = 110;

/** Builds the padlocked cage with the bandleader of `worldId` in it; returns every object made. */
export function buildAlmostCage(
  scene: Phaser.Scene,
  worldId: string,
  x: number,
  footY: number,
  height: number,
  depth: number,
): Phaser.GameObjects.GameObject[] {
  const width = height * CAGE_ASPECT;
  const keys = cageKeys(scene);
  const box = scene.add.container(x, footY).setDepth(depth);
  box.add(scene.add.image(0, 0, keys.back).setOrigin(0.5, 1).setDisplaySize(width, height));
  const def = bandleaderFor(worldId);
  const pic = def ? leaderPictureKey(def, true, (k) => scene.textures.exists(k)) : null;
  if (pic) {
    const feet = creatureFeet(0, 0, width, height);
    const creature = scene.add.image(feet.x, feet.y, pic).setOrigin(0.5, 1);
    const aspect = creature.width / creature.height;
    creature.setDisplaySize(
      creatureFitHeight(width, height, aspect) * aspect,
      creatureFitHeight(width, height, aspect),
    );
    box.add(creature);
  }
  box.add(scene.add.image(0, 0, keys.front).setOrigin(0.5, 1).setDisplaySize(width, height));
  const lockH = height * PADLOCK_HEIGHT_SHARE;
  for (let i = 0; i < ACT_COUNT; i++) {
    const at = padlockSpot(i, width, height);
    box.add(
      scene.add.image(at.x, at.y, keys.padlock).setDisplaySize(lockH * PADLOCK_ASPECT, lockH),
    );
  }
  scene.tweens.add({
    targets: box,
    angle: { from: -SHAKE_DEG, to: SHAKE_DEG },
    duration: SHAKE_MS,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return [box];
}

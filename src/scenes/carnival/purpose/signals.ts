/** What the purpose's parts tell each other about one scene: whether a close-up still holds the cage (the pips and the peek wait for it), and when it landed. */

import type Phaser from 'phaser';

const holding = new WeakSet<Phaser.Scene>();
const landed = new WeakMap<Phaser.Scene, number>();

export function holdCage(scene: Phaser.Scene, on: boolean): void {
  if (on) holding.add(scene);
  else holding.delete(scene);
}

/** True while the close-up is drawing the cage (the corner's pips and peek keep out of the way). */
export function cageHeld(scene: Phaser.Scene): boolean {
  return holding.has(scene);
}

/** The close-up's cage reached its corner (the peek gloats now). */
export function noteLanded(scene: Phaser.Scene): void {
  landed.set(scene, (landed.get(scene) ?? 0) + 1);
}

/** How many times a close-up has landed in this scene (a new world is a new scene). */
export function landings(scene: Phaser.Scene): number {
  return landed.get(scene) ?? 0;
}

const bannered = new WeakMap<Phaser.Scene, number>();

/** The FREE THE BAND! banner went up in this scene at scene time `at` (the band strip tours the band after it). */
export function noteBanner(scene: Phaser.Scene, at: number): void {
  bannered.set(scene, at);
}

/** When the banner went up in this scene (scene time), or null. */
export function bannerAt(scene: Phaser.Scene): number | null {
  return bannered.get(scene) ?? null;
}
